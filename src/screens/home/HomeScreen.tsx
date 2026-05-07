import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import Swiper from 'react-native-swiper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchBanners } from '@/api/banners';
import { useAuth } from '@/context/AuthContext';
import { useHealthCheck } from '@/hooks/useHealthCheck';
import type { BannerItem } from '@/types/api';
import { APP_NAME, APP_TAGLINE } from '@/utils/constants';

function formatBloodGroup(group: string): string {
  // Superscript plus avoids bottom-line artifacts on some Android fonts.
  return group.replace(/\+/g, '⁺');
}

export default function HomeScreen() {
  const { session } = useAuth();
  const { apiBaseUrl, status } = useHealthCheck();
  const { width: viewportWidth } = useWindowDimensions();
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [realtimeStatus, setRealtimeStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [profileCardHeight, setProfileCardHeight] = useState(100);
  const bannerHeight = Math.max(120, Math.round(profileCardHeight * 1.15));
  const bannerWidth = Math.max(1, viewportWidth - 24);

  useEffect(() => {
    let cancelled = false;
    fetchBanners()
      .then((data) => {
        if (!cancelled) setBanners(data);
      })
      .catch(() => {
        if (!cancelled) setBanners([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!apiBaseUrl) {
      setRealtimeStatus('disconnected');
      return;
    }
    let socket: Socket | null = null;
    try {
      setRealtimeStatus('connecting');
      socket = io(apiBaseUrl, {
        transports: ['websocket', 'polling'],
        timeout: 5000,
      });
      socket.on('connect', () => setRealtimeStatus('connected'));
      socket.on('disconnect', () => setRealtimeStatus('disconnected'));
      socket.on('connect_error', () => setRealtimeStatus('disconnected'));
      socket.emit('ping');
    } catch {
      setRealtimeStatus('disconnected');
    }
    return () => {
      socket?.disconnect();
    };
  }, [apiBaseUrl]);

  if (!apiBaseUrl) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Text style={styles.title}>{APP_NAME}</Text>
        <Text style={styles.body}>
          Add a `.env` file in the `user` folder with{' '}
          <Text style={styles.mono}>EXPO_PUBLIC_API_URL</Text>, then restart Expo.
        </Text>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.outer} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={status !== null && status.length > 120}
      >
        {session ? (
          <View
            style={styles.profileCard}
            onLayout={(event) => {
              const nextHeight = Math.round(event.nativeEvent.layout.height);
              if (nextHeight > 0 && nextHeight !== profileCardHeight) {
                setProfileCardHeight(nextHeight);
              }
            }}
          >
            <View style={styles.row}>
              <View style={styles.infoCol}>
                <Text style={styles.cardLabel}>Blood DOT ID</Text>
                <Text style={styles.cardId}>{session.bloodDotId}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={[styles.cardLabel, styles.groupLabel]}>Blood Group</Text>
                <View style={styles.dropWrap}>
                  <MaterialCommunityIcons name="water" size={58} color="#b91c1c" style={styles.dropIcon} />
                  <View style={styles.dropHighlight} />
                  <Text style={styles.dropText}>{formatBloodGroup(session.bloodGroup)}</Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}
        {banners.length > 0 ? (
          <View style={[styles.bannerSection, { width: bannerWidth, marginHorizontal: -12 }]}>
            <View style={[styles.bannerSwiperWrap, { width: bannerWidth, height: bannerHeight }]}>
              <Swiper
                autoplay={banners.length > 1}
                autoplayTimeout={3.5}
                loop={banners.length > 1}
                onIndexChanged={setBannerIndex}
                showsPagination={false}
              >
                {banners.map((banner) => (
                  <View key={banner._id} style={styles.bannerSlide}>
                    <Image source={{ uri: banner.imageUrl }} style={[styles.bannerImage, { height: bannerHeight }]} resizeMode="cover" />
                    {banner.title ? <Text style={styles.bannerTitle}>{banner.title}</Text> : null}
                  </View>
                ))}
              </Swiper>
            </View>
            <View style={styles.bannerDots}>
              {banners.map((banner, idx) => (
                <View
                  key={banner._id}
                  style={[styles.bannerDot, bannerIndex === idx ? styles.bannerDotActive : null]}
                />
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.title}>{APP_NAME}</Text>
        <Text style={styles.subtitle}>{APP_TAGLINE}</Text>
        <Text style={styles.apiLine} selectable>
          API base: {apiBaseUrl}
        </Text>
        <Text style={styles.realtimeLine}>
          Realtime: {realtimeStatus === 'connected' ? 'Connected' : realtimeStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
        </Text>
        {status === null ? (
          <ActivityIndicator style={styles.spinner} color="#b91c1c" />
        ) : (
          <Text style={styles.body}>{status}</Text>
        )}
      </ScrollView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: '#ffffff' },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 6,
    paddingBottom: 16,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    color: '#991b1b',
  },
  subtitle: {
    fontSize: 15,
    color: '#9f1239',
    marginBottom: 12,
  },
  apiLine: {
    fontSize: 12,
    color: '#881337',
    fontFamily: 'monospace',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  realtimeLine: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    color: '#7f1d1d',
    textAlign: 'center',
    lineHeight: 22,
  },
  mono: {
    fontFamily: 'monospace',
    backgroundColor: '#ffe4e6',
    color: '#991b1b',
  },
  spinner: { marginTop: 12 },
  profileCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#b91c1c',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  row: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoCol: { flex: 1, alignItems: 'center' },
  cardLabel: { fontSize: 11, color: '#6b7280' },
  cardId: { fontSize: 18, fontWeight: '800', color: '#b91c1c', letterSpacing: 1.2, marginTop: 2 },
  groupLabel: { marginTop: 0 },
  dropWrap: {
    width: 92,
    height: 70,
    marginTop: -6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  dropIcon: {
    transform: [{ translateX: 4 }],
  },
  dropHighlight: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.85)',
    top: 21,
    left: 25,
  },
  dropText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0,
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingLeft: 4,
    includeFontPadding: false,
  },
  bannerSection: {
    width: '100%',
    marginBottom: 14,
    alignItems: 'center',
  },
  bannerSwiperWrap: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  bannerSlide: {
    width: '100%',
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  bannerTitle: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bannerDots: { flexDirection: 'row', justifyContent: 'center', marginTop: 8, gap: 6 },
  bannerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#d1d5db' },
  bannerDotActive: { backgroundColor: '#b91c1c', width: 16 },
});
