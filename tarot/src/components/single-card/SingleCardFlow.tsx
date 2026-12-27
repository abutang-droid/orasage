'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@orasage/ui/button';
import { MantoThinking } from '@/components/MantoThinking';
import { DestinySliceDeck } from '@/components/single-card/DestinySliceDeck';
import { DestinySliceFocusResult } from '@/components/single-card/DestinySliceFocusResult';
import { SingleCardReveal } from '@/components/single-card/SingleCardReveal';
import { useSingleCardCopy } from '@/lib/i18n/reading-copy';
import { useTarotLocale } from '@/lib/i18n/context';
import { Disclaimer, ResultExitLinks } from '@/lib/orasage-app-shell';
import type {
  DestinySliceFocusPayload,
  SingleCardBriefPayload,
  SingleCardRecordDto,
  SingleCardStoredCard,
} from '@/lib/single-card/types';
import {
  isDestinySliceFocus,
  isDestinySliceGuidance,
  isSingleCardVerdict,
} from '@/lib/single-card/types';

type SessionPayload = {
  isLoggedIn: boolean;
  nickname: string | null;
  unlocked: boolean;
  record: SingleCardRecordDto | null;
};

type Step = 'loading' | 'intro' | 'drawing' | 'result';

function langBody(lang: string) {
  if (lang === 'en') return { language: 'en' };
  if (lang === 'pt') return { language: 'pt-BR' };
  if (lang === 'es') return { language: 'en' };
  return { language: 'zh-CN' };
}

function normalizeFocus(
  brief: SingleCardBriefPayload | null,
): DestinySliceFocusPayload | null {
  if (!brief) return null;
  if (isDestinySliceFocus(brief)) return brief;
  if (isDestinySliceGuidance(brief)) {
    return {
      tendency: '警惕',
      probability: '—',
      deconstruction: brief.insight,
      threshold: brief.action,
      llm: brief.llm,
    };
  }
  if (isSingleCardVerdict(brief)) {
    const tendencyMap = {
      yes: 'Yes',
      no: 'No',
      lean_yes: 'Yes',
      lean_no: 'No',
      unclear: '警惕',
    } as const;
    return {
      tendency: tendencyMap[brief.verdict],
      probability: '—',
      deconstruction: brief.explanation,
      threshold: brief.guidance,
      llm: brief.llm,
    };
  }
  if ('text' in brief) {
    return {
      tendency: '警惕',
      probability: '—',
      deconstruction: brief.text,
      threshold: '—',
      llm: brief.llm,
    };
  }
  return null;
}

export function SingleCardFlow() {
  const copy = useSingleCardCopy();
  const { locale } = useTarotLocale();
  const [step, setStep] = useState<Step>('loading');
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [question, setQuestion] = useState('');
  const [readingId, setReadingId] = useState<string | null>(null);
  const [card, setCard] = useState<SingleCardStoredCard | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [focus, setFocus] = useState<DestinySliceFocusPayload | null>(null);
  const [error, setError] = useState('');
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const [drawLoading, setDrawLoading] = useState(false);

  const loadGuidance = useCallback(async (id: string) => {
    setGuidanceLoading(true);
    setError('');
    try {
      const res = await fetch('/api/single-card/brief', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readingId: id, ...langBody(copy.lang) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || copy.guidanceFailed);
      setFocus(normalizeFocus(data.brief as SingleCardBriefPayload));
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.guidanceFailed);
      setStep('result');
    } finally {
      setGuidanceLoading(false);
    }
  }, [copy]);

  const hydrateRecord = useCallback((rec: SingleCardRecordDto) => {
    setReadingId(rec.id);
    setCard(rec.card);
    setRevealed(true);

    const f = normalizeFocus(rec.briefText);
    if (f) {
      setFocus(f);
      setStep('result');
    } else {
      setStep('drawing');
      void loadGuidance(rec.id);
    }
  }, [loadGuidance]);

  const loadSession = useCallback(async () => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const readingParam = params?.get('readingId');

    const qs = readingParam ? `?readingId=${encodeURIComponent(readingParam)}` : '';

    const res = await fetch(`/api/single-card/session${qs}`, { credentials: 'include', cache: 'no-store' });
    const data = (await res.json()) as SessionPayload;
    setSession(data);

    if (data.record) {
      hydrateRecord(data.record);
      return;
    }

    setStep('intro');
  }, [hydrateRecord]);

  useEffect(() => {
    void loadSession().catch(() => setError(copy.loadFailed));
  }, [loadSession, copy.loadFailed]);

  const submitDraw = async (pickIndex: number) => {
    setStep('drawing');
    setRevealed(false);
    setCard(null);
    setFocus(null);
    setDrawLoading(true);
    setError('');
    try {
      const trimmed = question.trim();
      const res = await fetch('/api/single-card/start', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickIndex,
          ...(trimmed ? { question: trimmed } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || copy.drawFailed);
      setReadingId(data.readingId);
      setCard(data.card);
      setDrawLoading(false);
      setTimeout(() => setRevealed(true), 600);

      setTimeout(() => void loadGuidance(data.readingId), 1300);
    } catch (err) {
      setDrawLoading(false);
      setError(err instanceof Error ? err.message : copy.drawFailed);
      setStep('intro');
    }
  };

  const showFocus = Boolean(focus);

  if (step === 'loading') {
    return (
      <div className="three-card-page">
        <div className="daily-fortune-quota-loading" style={{ padding: '48px 0' }}>
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="three-card-page destiny-slice-page">
      <div className="page-header animate-fade-in-up">
        <h1>{copy.title}</h1>
        <p className="destiny-slice-status">{copy.statusBadge}</p>
        {session?.nickname ? (
          <p className="destiny-slice-greeting">{copy.nicknameGreeting(session.nickname)}</p>
        ) : null}
      </div>

      {step === 'intro' && (
        <div className="destiny-slice-intro animate-fade-in-up delay-200">
          <div className="card daily-fortune-panel">
            <p className="daily-fortune-panel-lead destiny-slice-intro-lead">
              {copy.introLead.split('\n').map((line, i) => (
                <span key={i}>
                  {line}
                  {i < copy.introLead.split('\n').length - 1 ? <br /> : null}
                </span>
              ))}
            </p>
            <label className="three-card-question-label" htmlFor="destiny-slice-question">
              {copy.questionLabel}
            </label>
            <textarea
              id="destiny-slice-question"
              className="three-card-question-input destiny-slice-question-input"
              rows={2}
              maxLength={500}
              placeholder={copy.questionPlaceholder}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </div>

          <DestinySliceDeck
            disabled={drawLoading}
            hint={copy.deckHint}
            pickLabel={copy.pickCard}
            onPick={(index) => void submitDraw(index)}
          />
        </div>
      )}

      {step === 'drawing' && (
        <div className="daily-fortune-draw card animate-fade-in-up">
          {drawLoading || !card ? (
            <MantoThinking message={copy.drawing} hint={copy.drawingHint} />
          ) : guidanceLoading ? (
            <>
              <SingleCardReveal
                card={card}
                revealed={revealed}
                orientationLabel={copy.orientation}
                hint={revealed ? copy.cardRevealed : copy.cardFlipping}
              />
              <MantoThinking message={copy.writingGuidance} hint={copy.writingGuidanceHint} />
            </>
          ) : null}
        </div>
      )}

      {step === 'result' && card && (
        <div className="destiny-slice-result animate-fade-in-up">
          <Disclaimer variant="full" locale={locale} className="mb-4" />
          <ResultExitLinks locale={locale} readingId={readingId} className="mb-4" />
          <SingleCardReveal
            card={card}
            revealed
            orientationLabel={copy.orientation}
          />

          {showFocus && focus ? (
            <>
              <DestinySliceFocusResult
                focus={focus}
                sectionTendency={copy.sectionTendency}
                sectionDeconstruction={copy.sectionDeconstruction}
                sectionThreshold={copy.sectionThreshold}
                coreTendencyLabel={copy.coreTendencyLabel}
                energyProbabilityLabel={copy.energyProbabilityLabel}
              />

              <Button
                type="button"
                variant="ghost"
                className="w-full mt-3"
                onClick={() => {
                  setReadingId(null);
                  setCard(null);
                  setFocus(null);
                  setRevealed(false);
                  setQuestion('');
                  setStep('intro');
                }}
              >
                {copy.drawAgain}
              </Button>
            </>
          ) : (
            <div className="card destiny-slice-locked">
              <p className="destiny-slice-locked-hint">{guidanceLoading ? copy.writingGuidance : copy.guidanceFailed}</p>
              {error ? <p className="paywall-error">{error}</p> : null}
              {guidanceLoading ? <div className="spinner" /> : null}
              {!guidanceLoading && readingId ? (
                <Button type="button" className="w-full mt-3" onClick={() => void loadGuidance(readingId)}>
                  {copy.drawAgain}
                </Button>
              ) : null}
            </div>
          )}
        </div>
      )}

      {error && step !== 'result' ? (
        <p style={{ textAlign: 'center', color: '#b91c1c', fontSize: 13, marginTop: 16 }}>{error}</p>
      ) : null}

      <Button asChild variant="ghost" className="daily-fortune-coming-back mt-5 orasage-subpage-back-local">
        <Link href="/">{copy.backHome}</Link>
      </Button>
    </div>
  );
}
