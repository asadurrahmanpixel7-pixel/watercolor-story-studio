import React from 'react';
import { Composition } from 'remotion';
import { WatercolorStory, WatercolorStoryProps } from './WatercolorStory';

const sampleSrt = `1
00:00:00,000 --> 00:00:04,500
একটি পুরনো খাতার পাতায় লেখা ছিল নতুন শুরুর হিসাব।

2
00:00:04,600 --> 00:00:09,500
অপেক্ষা করার প্রতিটি মাসের আলাদা একটি দাম দিতে হয়।

3
00:00:09,600 --> 00:00:15,000
চেনা নিরাপদ গণ্ডি ছেড়ে প্রথম পদক্ষেপ নেওয়াই আসল পরিবর্তন।`;

const defaultProps: WatercolorStoryProps = {
  audioFile: 'audio/voiceover.mp3',
  bgmFile: '', // ব্যাকগ্রাউন্ড মিউজিক দিলে 'audio/bgm.mp3' লিখবে
  bgmVolume: 0.08,
  srtContent: sampleSrt,
  scenes: [
    {
      id: 'scene-1',
      image: 'scenes/scene1.png',
      startSec: 0,
      endSec: 5,
      motion: 'zoom-in',
    },
    {
      id: 'scene-2',
      image: 'scenes/scene2.png',
      startSec: 5,
      endSec: 10,
      motion: 'pan-left',
    },
    {
      id: 'scene-3',
      image: 'scenes/scene3.png',
      startSec: 10,
      endSec: 15,
      motion: 'zoom-out',
    },
  ],
  infoCards: [
    {
      id: 'card-1',
      badge: 'হিসাব নোট',
      title: 'অপেক্ষার মোট খরচ',
      highlightValue: '৳ ১,৭৮,০০০',
      description: 'সিদ্ধান্ত নিতে ৬ মাস দেরি করার ফল',
      startSec: 4.8,
      endSec: 9.2,
      position: 'top',
    },
    {
      id: 'card-2',
      badge: 'শিক্ষা ১',
      title: 'ছোট করেই শুরু করো',
      description: 'আইডিয়া শুধু খাতায় ফেলে রেখো না',
      startSec: 10.2,
      endSec: 14.5,
      position: 'top',
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  const totalDurationSec = 15; // তোমার ভয়েস অডিওর মোট সেকেন্ড অনুযায়ী পরে বদলাবে
  const fps = 30;

  return (
    <Composition
      id="WatercolorStory"
      component={WatercolorStory}
      durationInFrames={totalDurationSec * fps}
      fps={fps}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
};
