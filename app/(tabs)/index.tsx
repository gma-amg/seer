import React, { useMemo, useRef, useState } from 'react';
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { CategoryFolderCard } from '@/components/CategoryFolderCard';
import { ReelCard } from '@/components/ReelCard';
import { StateView } from '@/components/StateView';
import { SeerLogo } from '@/components/Brand';
import { WorldPreview } from '@/components/WorldPreview';
import { useReels } from '@/hooks/useReels';
import { tokens } from '@/theme/tokens';
import { ReelCategory, ReelItem } from '@/types/reel';
import { extractMapPins } from '@/utils/mapPins';

const FOLDERS: ReelCategory[][] = [
  ['recipe', 'place'],
  ['itinerary', 'course'],
];

export default function HomeScreen() {
  const router = useRouter();
  const {
    reels,
    categoryCounts,
    filteredReels,
    searchQuery,
    setSearchQuery,
    clearFilters,
  } = useReels();
  const [searchOpen, setSearchOpen] = useState(false);
  const [url, setUrl] = useState('');
  const searchRef = useRef<TextInputInstance>(null);
  const pins = useMemo(() => extractMapPins(reels), [reels]);
  const recent = useMemo(
    () =>
      [...reels]
        .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))
        .slice(0, 8),
    [reels],
  );
  const openReel = (reel: ReelItem) => router.push(`/reel/${reel.id}`);
  const openSave = () =>
    // Expo Router decodes local params once more after query parsing.
    router.push({
      pathname: '/add',
      params: { url: encodeURIComponent(url.trim()) },
    });
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <SeerLogo />
          <View style={styles.headerActions}>
            <Pressable
              style={styles.circle}
              onPress={() => {
                setSearchOpen(!searchOpen);
                setSearchQuery('');
                requestAnimationFrame(() => searchRef.current?.focus());
              }}
              accessibilityRole="button"
              accessibilityLabel={
                searchOpen ? 'Close search' : 'Search your saves'
              }
            >
              <Ionicons
                name={searchOpen ? 'close-outline' : 'search-outline'}
                size={19}
                color={tokens.colors.textPrimary}
              />
            </Pressable>
            <Pressable
              style={styles.circle}
              onPress={() => router.push('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Your profile"
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={tokens.colors.textPrimary}
              />
            </Pressable>
          </View>
        </View>
        {searchOpen ? (
          <View style={styles.search}>
            <TextInput
              ref={searchRef}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search your saves…"
              placeholderTextColor={tokens.colors.textMuted}
              style={styles.input}
              autoCapitalize="none"
              accessibilityLabel="Search your saves"
            />
            <Text style={styles.caption}>{filteredReels.length} saves</Text>
          </View>
        ) : (
          <>
            <View style={styles.intro}>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.title}>
                Your little world, all in one place.
              </Text>
            </View>
            <View style={styles.saveArea}>
              <View style={styles.note} accessible={false}>
                <Text style={styles.hand}>start here</Text>
                <Svg width={33} height={29} viewBox="0 0 33 29">
                  <Path
                    d="M2 3 Q21 -1 27 20 M20 16 L28 22 L30 13"
                    fill="none"
                    stroke={tokens.colors.link}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <View style={styles.saveBar}>
                <TextInput
                  value={url}
                  onChangeText={setUrl}
                  placeholder="Paste a link you love…"
                  placeholderTextColor={tokens.colors.textMuted}
                  style={styles.input}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  returnKeyType="go"
                  onSubmitEditing={openSave}
                  accessibilityLabel="Link to save"
                />
                <Pressable
                  onPress={openSave}
                  style={({ pressed }) => [
                    styles.saveButton,
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Save it"
                >
                  <Ionicons
                    name="add"
                    size={26}
                    color={tokens.colors.surface}
                  />
                </Pressable>
              </View>
              <Text style={styles.helper}>
                Works with TikTok and Instagram links.
              </Text>
            </View>
          </>
        )}
        {searchOpen ? (
          <View style={styles.searchResults}>
            {filteredReels.map((reel) => (
              <ReelCard key={reel.id} reel={reel} onPress={openReel} />
            ))}
            {filteredReels.length === 0 && (
              <StateView
                variant="empty"
                title="Not in your scrapbook yet."
                description="Try another word, or save something new."
                actionLabel="Clear search"
                onAction={clearFilters}
              />
            )}
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <SectionHeader
                title="Your world"
                action="See map"
                onPress={() => router.push('/map')}
              />
              <WorldPreview
                pins={pins}
                trips={categoryCounts.itinerary}
                onPress={() => router.push('/map')}
              />
            </View>
            <View style={styles.section}>
              <SectionHeader
                title="Collections"
                action="See all"
                onPress={() => router.push('/library')}
              />
              <View style={styles.grid}>
                {FOLDERS.map((row, i) => (
                  <View key={i} style={styles.folderRow}>
                    {row.map((category) => (
                      <CategoryFolderCard
                        key={category}
                        category={category}
                        count={categoryCounts[category]}
                        onPress={(value) => router.push(`/folder/${value}`)}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.section}>
              <SectionHeader
                title="Recently saved"
                action="See all"
                onPress={() => router.push('/library')}
              />
              {recent.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.recent}
                  contentContainerStyle={styles.recentContent}
                >
                  {recent.map((reel) => (
                    <ReelCard
                      key={reel.id}
                      reel={reel}
                      compact
                      onPress={openReel}
                    />
                  ))}
                </ScrollView>
              ) : (
                <StateView
                  variant="empty"
                  title="Your little world is waiting to be filled."
                  description="Start with a link you love."
                  actionLabel="Save something"
                  onAction={openSave}
                />
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({
  title,
  action,
  onPress,
}: {
  title: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable
        style={styles.textButton}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${action}: ${title}`}
      >
        <Text style={styles.link}>{action}</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: tokens.colors.background },
  content: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 54 : 16,
    paddingBottom: tokens.layout.scrollBottom,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intro: { marginTop: 30, gap: 8 },
  greeting: { ...tokens.typography.small, color: tokens.colors.textSecondary },
  title: { ...tokens.typography.title, color: tokens.colors.textPrimary },
  saveArea: { marginTop: 24 },
  note: {
    position: 'absolute',
    right: 64,
    top: -30,
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ rotate: '-5deg' }],
  },
  hand: {
    fontFamily: tokens.fonts.hand,
    fontSize: 21,
    color: tokens.colors.link,
  },
  saveBar: {
    minHeight: 64,
    padding: 6,
    paddingLeft: 20,
    borderRadius: 99,
    backgroundColor: tokens.colors.surface,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    boxShadow: '0 10px 30px rgba(43,33,29,0.05)',
  },
  input: {
    ...tokens.typography.body,
    color: tokens.colors.textPrimary,
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
  },
  saveButton: {
    width: 52,
    height: 52,
    borderRadius: 99,
    backgroundColor: tokens.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: {
    ...tokens.typography.caption,
    fontSize: 13,
    lineHeight: 19,
    color: tokens.colors.textSecondary,
    marginTop: 10,
    marginLeft: 20,
  },
  section: { marginTop: 36 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    ...tokens.typography.section,
    color: tokens.colors.textPrimary,
  },
  textButton: { minHeight: 44, justifyContent: 'center', paddingLeft: 12 },
  link: {
    ...tokens.typography.small,
    color: tokens.colors.textPrimary,
    textDecorationLine: 'underline',
  },
  grid: { gap: 24 },
  folderRow: { flexDirection: 'row', gap: 12 },
  recent: { marginHorizontal: -20 },
  recentContent: { paddingHorizontal: 20, gap: 12, paddingBottom: 8 },
  search: {
    marginTop: 24,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caption: { ...tokens.typography.caption, color: tokens.colors.textSecondary },
  searchResults: { marginTop: 24, gap: 16 },
});
