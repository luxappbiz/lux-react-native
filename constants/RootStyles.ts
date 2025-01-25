import { ViewStyle } from 'react-native'

export const ROOT_FONT_FAMILY = 'PlayfairDisplay-Regular'

export const PageBaseStyle: ViewStyle = {
  width: '100%',
  minHeight: '100%',
}

export const PageDarkStyle: ViewStyle = {
  ...PageBaseStyle,
}

export const PageLightStyle: ViewStyle = {
  ...PageBaseStyle,
}

export const RootTheme = {
  dark: {
    "colors": {
      "primary": "rgb(255, 255, 255)",
      "onPrimary": "rgb(0, 0, 0)",
      "primaryContainer": "rgb(147, 0, 4)",
      "onPrimaryContainer": "rgb(255, 218, 213)",
      "secondary": "rgb(248, 189, 42)",
      "onSecondary": "rgb(64, 45, 0)",
      "secondaryContainer": "rgb(92, 67, 0)",
      "onSecondaryContainer": "rgb(255, 223, 160)",
      "tertiary": "rgb(79, 216, 235)",
      "onTertiary": "rgb(0, 54, 61)",
      "tertiaryContainer": "rgb(0, 79, 88)",
      "onTertiaryContainer": "rgb(151, 240, 255)",
      "error": "rgb(255, 180, 171)",
      "onError": "rgb(105, 0, 5)",
      "errorContainer": "rgb(147, 0, 10)",
      "onErrorContainer": "rgb(255, 180, 171)",
      "background": "rgb(32, 26, 25)",
      "onBackground": "rgb(237, 224, 222)",
      "surface": "rgb(32, 26, 25)",
      "onSurface": "rgb(237, 224, 222)",
      "surfaceVariant": "rgb(83, 67, 65)",
      "onSurfaceVariant": "rgb(216, 194, 190)",
      "outline": "rgb(160, 140, 137)",
      "outlineVariant": "rgb(83, 67, 65)",
      "shadow": "rgb(0, 0, 0)",
      "scrim": "rgb(0, 0, 0)",
      "inverseSurface": "rgb(237, 224, 222)",
      "inverseOnSurface": "rgb(54, 47, 46)",
      "inversePrimary": "rgb(192, 0, 7)",
      "elevation": {
        "level0": "transparent",
        "level1": "rgb(43, 34, 32)",
        "level2": "rgb(50, 38, 37)",
        "level3": "rgb(57, 43, 41)",
        "level4": "rgb(59, 45, 42)",
        "level5": "rgb(63, 48, 45)"
      },
      "surfaceDisabled": "rgba(237, 224, 222, 0.12)",
      "onSurfaceDisabled": "rgba(237, 224, 222, 0.38)",
      "backdrop": "rgba(59, 45, 43, 0.4)"
    }
  },
  light: {
    "colors": {
      "primary": "rgb(0, 0, 0)",
      "onPrimary": "rgb(255, 255, 255)",
      "primaryContainer": "rgb(255, 218, 213)",
      "onPrimaryContainer": "rgb(65, 0, 1)",
      "secondary": "rgb(121, 89, 0)",
      "onSecondary": "rgb(255, 255, 255)",
      "secondaryContainer": "rgb(255, 223, 160)",
      "onSecondaryContainer": "rgb(38, 26, 0)",
      "tertiary": "rgb(0, 104, 116)",
      "onTertiary": "rgb(255, 255, 255)",
      "tertiaryContainer": "rgb(151, 240, 255)",
      "onTertiaryContainer": "rgb(0, 31, 36)",
      "error": "rgb(186, 26, 26)",
      "onError": "rgb(255, 255, 255)",
      "errorContainer": "rgb(255, 218, 214)",
      "onErrorContainer": "rgb(65, 0, 2)",
      "background": "rgb(255, 251, 255)",
      "onBackground": "rgb(32, 26, 25)",
      "surface": "rgb(255, 251, 255)",
      "onSurface": "rgb(32, 26, 25)",
      "surfaceVariant": "rgb(245, 221, 218)",
      "onSurfaceVariant": "rgb(83, 67, 65)",
      "outline": "rgb(133, 115, 112)",
      "outlineVariant": "rgb(216, 194, 190)",
      "shadow": "rgb(0, 0, 0)",
      "scrim": "rgb(0, 0, 0)",
      "inverseSurface": "rgb(54, 47, 46)",
      "inverseOnSurface": "rgb(251, 238, 236)",
      "inversePrimary": "rgb(255, 180, 169)",
      "elevation": {
        "level0": "transparent",
        "level1": "rgb(252, 238, 243)",
        "level2": "rgb(250, 231, 235)",
        "level3": "rgb(248, 223, 228)",
        "level4": "rgb(247, 221, 225)",
        "level5": "rgb(246, 216, 220)"
      },
      "surfaceDisabled": "rgba(32, 26, 25, 0.12)",
      "onSurfaceDisabled": "rgba(32, 26, 25, 0.38)",
      "backdrop": "rgba(59, 45, 43, 0.4)"
    }
  },
}

export const ProductsListingStyles: ViewStyle = {
  flex: 1,
  // justifyContent: 'flex-start',
  // alignItems: 'center',
  rowGap: 16,
  // padding: 16,
  // height: 100,
  // maxHeight: 'calc(100vh - 108px)',
  overflow: 'scroll',
}

export const ProductCardStyles = {
  card: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 4,
    boxShadowOffset: { width: 0, height: 2 },
    boxShadowOpacity: 0.1,
    boxShadowRadius: 2,
  },
  image: {
    width: '100%',
    height: 192,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  cardBody: {
    // flex: '1 1 auto',
    padding: 16,
    borderRadius: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  soldOut: {
    textTransform: 'uppercase',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardTitle: {
    color: '#000000',
    fontSize: 20,
    marginBottom: 8,
  },
  price: {
    fontWeight: 'bold',
  },
  status: {
    textTransform: 'uppercase',
    fontWeight: 'bold',
    marginBottom: 8,
  }
}

export const SingleProductStyles = {
  title: {
    fontSize: 20,
    marginBottom: 16,
  },
  price: {
    fontWeight: 'bold',
    marginBottom: 16,
  }
}
