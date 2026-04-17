import { ViewStyle } from 'react-native'
import { MD3_THEMES } from './Colors'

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
    colors: {
      ...MD3_THEMES.dark,
      elevation: {
        level0: 'transparent',
        level1: 'rgb(43, 34, 32)',
        level2: 'rgb(50, 38, 37)',
        level3: 'rgb(57, 43, 41)',
        level4: 'rgb(59, 45, 42)',
        level5: 'rgb(63, 48, 45)'
      },
      surfaceDisabled: 'rgba(237, 224, 222, 0.12)',
      onSurfaceDisabled: 'rgba(237, 224, 222, 0.38)',
      backdrop: 'rgba(59, 45, 43, 0.4)'
    }
  },
  light: {
    colors: {
      ...MD3_THEMES.light,
      elevation: {
        level0: 'transparent',
        level1: 'rgb(252, 238, 243)',
        level2: 'rgb(250, 231, 235)',
        level3: 'rgb(248, 223, 228)',
        level4: 'rgb(247, 221, 225)',
        level5: 'rgb(246, 216, 220)'
      },
      surfaceDisabled: 'rgba(32, 26, 25, 0.12)',
      onSurfaceDisabled: 'rgba(32, 26, 25, 0.38)',
      backdrop: 'rgba(59, 45, 43, 0.4)'
    }
  },
}

export const ProductsListingStyles: ViewStyle = {
  flex: 1,
  rowGap: 16,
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
    padding: 16,
    borderRadius: 4,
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
