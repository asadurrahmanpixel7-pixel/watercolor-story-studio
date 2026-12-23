import React, { useEffect, useMemo, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { parseSrtWithWordTimings } from './srtParser';

export interface SceneItem {
  id: string;
  image: string;
  startSec: number;
  endSec: number;
  motion?: 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
}

export interface InfoCardItem {
  id: string;
  badge?: string;
  title: string;
  highlightValue?: string;
  description?: string;
  startSec: number;
  endSec: number;
  position?: 'top' | 'center';
}

export interface WatercolorStoryProps {
  scenes: SceneItem[];
  infoCards: InfoCardItem[];
  srtContent: string;
  audioFile: string;
  bgmFile?: string;
  bgmVolume?: number;
}

export const WatercolorStory: React.FC<WatercolorStoryProps> = ({
  scenes,
  infoCards,
  srtContent,
  audioFile,
  bgmFile,
  bgmVolume = 0.08,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const [fontHandle] = useState(() => delayRender('Loading Bengali font'));
  useEffect(() => {
    const font = new FontFace(
      'HindSiliguriCustom',
      `url(${staticFile('fonts/HindSiliguri-Bold.ttf')})`
    );
    font
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(fontHandle);
      })
      .catch(() => {
        continueRender(fontHandle);
      });
  }, [fontHandle]);

  const subtitleBlocks = useMemo(
    () => parseSrtWithWordTimings(srtContent),
    [srtContent]
  );

  const activeBlock = subtitleBlocks.find(
    (b) => currentSec >= b.startSec && currentSec <= b.endSec
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F5EFE2',
        fontFamily: "'HindSiliguriCustom', 'Noto Sans Bengali', sans-serif",
        overflow: 'hidden',
      }}
    >
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {bgmFile && <Audio src={staticFile(bgmFile)} volume={bgmVolume} loop />}

      {scenes.map((scene, index) => {
        const fadeDuration = 0.45;
        const isVisible =
          currentSec >= scene.startSec - fadeDuration &&
          currentSec <= scene.endSec + fadeDuration;

        if (!isVisible) return null;

        const progress = interpolate(
          currentSec,
          [scene.startSec, scene.endSec],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.sin),
          }
        );

        const enterOpacity =
          index === 0
            ? 1
            : interpolate(
                currentSec,
                [scene.startSec - fadeDuration, scene.startSec + 0.15],
                [0, 1],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              );

        const exitOpacity =
          index === scenes.length - 1
            ? 1
            : interpolate(
                currentSec,
                [scene.endSec - 0.15, scene.endSec + fadeDuration],
                [1, 0],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
              );

        const opacity = Math.min(enterOpacity, exitOpacity);

        let scale = 1;
        let translateX = 0;
        let translateY = 0;

        switch (scene.motion || 'zoom-in') {
          case 'zoom-in':
            scale = interpolate(progress, [0, 1], [1.0, 1.09]);
            translateY = interpolate(progress, [0, 1], [0, -14]);
            break;
          case 'zoom-out':
            scale = interpolate(progress, [0, 1], [1.09, 1.0]);
            break;
          case 'pan-left':
            scale = 1.08;
            translateX = interpolate(progress, [0, 1], [24, -24]);
            break;
          case 'pan-right':
            scale = 1.08;
            translateX = interpolate(progress, [0, 1], [-24, 24]);
            break;
        }

        return (
          <AbsoluteFill key={scene.id} style={{ opacity }}>
            <Img
              src={staticFile(scene.image)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
                transformOrigin: 'center center',
              }}
            />
          </AbsoluteFill>
        );
      })}

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at center, transparent 58%, rgba(28, 22, 16, 0.24) 100%)',
          boxShadow: 'inset 0 0 0 14px rgba(247, 241, 227, 0.55)',
        }}
      />

      {infoCards.map((card) => {
        if (currentSec < card.startSec || currentSec > card.endSec) return null;

        const enterSpring = spring({
          frame: Math.max(0, Math.round((currentSec - card.startSec) * fps)),
          fps,
          config: { damping: 14, stiffness: 130 },
        });

        const exitFade = interpolate(
          currentSec,
          [card.endSec - 0.25, card.endSec],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

        const translateY = interpolate(enterSpring, [0, 1], [-35, 0]);
        const scale = interpolate(enterSpring, [0, 1], [0.92, 1]);

        return (
          <div
            key={card.id}
            style={{
              position: 'absolute',
              top: card.position === 'center' ? '34%' : '130px',
              left: '50%',
              transform: `translateX(-50%) translateY(${translateY}px) scale(${scale})`,
              opacity: enterSpring * exitFade,
              width: '84%',
              maxWidth: '880px',
              backgroundColor: '#FFFDF7',
              border: '3.5px solid #1C1917',
              borderRadius: '20px',
              padding: '28px 34px',
              boxShadow: '8px 8px 0px #1C1917',
              color: '#1C1917',
            }}
          >
            {card.badge && (
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: '#FACC15',
                  border: '2px solid #1C1917',
                  borderRadius: '999px',
                  padding: '4px 16px',
                  fontSize: '26px',
                  fontWeight: 700,
                  marginBottom: '12px',
                }}
              >
                {card.badge}
              </div>
            )}

            <div
              style={{
                fontSize: '40px',
                fontWeight: 700,
                lineHeight: 1.3,
              }}
            >
              {card.title}
            </div>

            {card.highlightValue && (
              <div
                style={{
                  fontSize: '54px',
                  fontWeight: 800,
                  color: '#B91C1C',
                  marginTop: '6px',
                  lineHeight: 1.2,
                }}
              >
                {card.highlightValue}
              </div>
            )}

            {card.description && (
              <div
                style={{
                  fontSize: '30px',
                  color: '#44403C',
                  marginTop: '10px',
                  lineHeight: 1.4,
                }}
              >
                {card.description}
              </div>
            )}
          </div>
        );
      })}

      {activeBlock && (
        <div
          style={{
            position: 'absolute',
            bottom: '240px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '88%',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(22, 19, 16, 0.86)',
              border: '2px solid rgba(255, 250, 240, 0.22)',
              borderRadius: '18px',
              padding: '18px 28px',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.32)',
              textAlign: 'center',
              lineHeight: 1.45,
            }}
          >
            {activeBlock.words.map((w, idx) => {
              const isSpoken = currentSec >= w.startSec;
              const isCurrent =
                currentSec >= w.startSec && currentSec <= w.endSec;

              return (
                <span
                  key={`${activeBlock.index}-${idx}`}
                  style={{
                    display: 'inline-block',
                    marginRight: '11px',
                    fontSize: '44px',
                    fontWeight: 700,
                    color: isCurrent
                      ? '#FACC15'
                      : isSpoken
                      ? '#FFFDF9'
                      : 'rgba(255, 253, 249, 0.55)',
                    transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                    transition: 'transform 0.08s ease-out, color 0.08s ease-out',
                    textShadow: isCurrent
                      ? '0 2px 10px rgba(250, 204, 21, 0.35)'
                      : 'none',
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
