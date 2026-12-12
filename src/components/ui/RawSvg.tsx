import React from 'react';
import { Platform, StyleProp, View, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

interface RawSvgProps {
  /** Inner SVG markup (no outer <svg>). */
  markup: string;
  viewBox: string;
  width: number | string;
  height: number | string;
  preserveAspectRatio?: string;
  overflowVisible?: boolean;
  style?: StyleProp<ViewStyle>;
}

const PRINT_LAYERS = /<rect[^>]*filter="url\(#seer(?:Grain|Speck)\)"[^>]*?(?:\/>|><\/rect>)/g;

/** Native SVG has no turbulence filters: drop print-grain layers and filter refs. */
function forNative(markup: string) {
  return markup
    .replace(PRINT_LAYERS, '')
    .replace(/\sfilter="url\(#seer\w+\)"/g, '')
    .replace(/\sstyle="[^"]*"/g, '');
}

/**
 * Renders kit SVG markup. On web it is real DOM SVG so the riso filters
 * (seerRough / seerGrain / seerSpeck / seerLift from <RisoDefs />) apply.
 */
export function RawSvg({
  markup,
  viewBox,
  width,
  height,
  preserveAspectRatio = 'xMidYMid meet',
  overflowVisible,
  style,
}: RawSvgProps) {
  if (Platform.OS === 'web') {
    return (
      <View style={[{ width: width as number, height: height as number }, style]} pointerEvents="none">
        {React.createElement('svg', {
          viewBox,
          width: '100%',
          height: '100%',
          preserveAspectRatio,
          'aria-hidden': true,
          focusable: 'false',
          style: { display: 'block', overflow: overflowVisible ? 'visible' : 'hidden' },
          dangerouslySetInnerHTML: { __html: markup },
        })}
      </View>
    );
  }
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${preserveAspectRatio}">${forNative(markup)}</svg>`;
  return (
    <View style={[{ width: width as number, height: height as number }, style]} pointerEvents="none">
      <SvgXml xml={xml} width="100%" height="100%" />
    </View>
  );
}
