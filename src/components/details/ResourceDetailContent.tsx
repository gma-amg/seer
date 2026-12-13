import React, { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { PressScale } from '@/components/ui/Buttons';
import { Icon } from '@/components/ui/Icon';
import { RisoTile } from '@/components/ui/Riso';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { tokens } from '@/theme/tokens';
import {
  RESOURCE_TYPE_LABELS,
  ReelItem,
  ResourceDetails,
  ResourceMediaType,
} from '@/types/reel';
import { RESOURCE_ART } from '@/utils/saveArt';
import { Bullet, CheckCircle, TintPill, kit } from './Kit';

const MEDIA_TINT: Record<ResourceMediaType, { bg: string; text: string }> = {
  book: { bg: tokens.colors.butterTint, text: tokens.colors.cocoa },
  podcast: { bg: tokens.colors.cobaltTint, text: tokens.colors.cobalt },
  youtube: { bg: '#FBE3DD', text: tokens.colors.tomato },
  substack: { bg: '#FCE9D6', text: '#A0521C' },
  article: { bg: '#E6F1EC', text: '#3F6A3C' },
};

export function ResourceMediaPill({ mediaType }: { mediaType: ResourceMediaType }) {
  const tint = MEDIA_TINT[mediaType] ?? MEDIA_TINT.article;
  return <TintPill label={RESOURCE_TYPE_LABELS[mediaType]} bg={tint.bg} color={tint.text} />;
}

export function ResourceDetailContent({
  reel,
  details,
}: {
  reel: ReelItem;
  details: ResourceDetails;
}) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const comments = reel.orianeData?.popularComments ?? [];
  const doneCount = details.resources.filter((r) => checkedIds[r.id]).length;

  const toggleDone = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      {details.resources.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title={`Saved ${RESOURCE_TYPE_LABELS[details.mediaType].toLowerCase()}s`} />
          <Text style={[kit.caption, styles.sub]}>
            {doneCount}/{details.resources.length} done · tap the circle to tick one off
          </Text>
          <View style={kit.card}>
            {details.resources.map((item, idx) => {
              const done = Boolean(checkedIds[item.id]);
              return (
                <View key={item.id} style={[kit.row, idx > 0 && kit.hairlineTop]}>
                  <PressScale
                    onPress={() => toggleDone(item.id)}
                    hitSlop={10}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`Mark ${item.title} done`}
                  >
                    <CheckCircle done={done} />
                  </PressScale>
                  <RisoTile
                    art={RESOURCE_ART[item.mediaType] ?? 'books'}
                    width={44}
                    height={44}
                    style={styles.thumb}
                  />
                  <PressScale
                    style={kit.flex}
                    onPress={() => Linking.openURL(item.url)}
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${item.title}`}
                  >
                    <Text style={[kit.name, styles.itemTitle, done && kit.struck]}>{item.title}</Text>
                    <Text style={kit.caption}>
                      {RESOURCE_TYPE_LABELS[item.mediaType]} · {item.creator}
                    </Text>
                    {item.note ? <Text style={[kit.helper, styles.itemNote]}>{item.note}</Text> : null}
                  </PressScale>
                  <PressScale
                    onPress={() => Linking.openURL(item.url)}
                    style={styles.openBtn}
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${item.title}`}
                  >
                    <Icon name="external" size={15} />
                  </PressScale>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {details.keyTakeaways.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title="Key takeaways" />
          {details.keyTakeaways.map((point, idx) => (
            <Bullet key={`${idx}-${point}`}>{point}</Bullet>
          ))}
        </View>
      ) : null}

      {comments.length > 0 ? (
        <View style={kit.section}>
          <SectionHeader title="What people are saying" />
          {comments.slice(0, 4).map((c, idx) => (
            <View key={`${idx}-${c.text.slice(0, 12)}`} style={kit.quoteCard}>
              <Text style={styles.quote}>“{c.text}”</Text>
              {c.author ? <Text style={kit.caption}>@{c.author.replace(/^@/, '')}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: -8, marginBottom: 12 },
  thumb: { borderRadius: tokens.radius.thumb, overflow: 'hidden' },
  itemTitle: { fontFamily: tokens.fonts.uiMedium },
  itemNote: { marginTop: 2 },
  openBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: tokens.colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colors.white,
  },
  quote: { ...tokens.typography.small, color: tokens.colors.ink },
});
