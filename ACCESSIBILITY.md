# Accessibility Implementation Guide

This document outlines the accessibility improvements implemented across the LUX app to ensure WCAG AA compliance and best practices for screen readers and keyboard navigation.

## Overview

The app now includes comprehensive accessibility features to support users with disabilities, including:
- Screen reader support (iOS VoiceOver, Android TalkBack)
- Keyboard navigation
- Proper semantic labels and roles
- Color contrast compliance (via Material Design 3)
- Focus indicators
- Accessible error messages

## Accessibility Props Used

### React Native Accessibility Props

All interactive components now include the following accessibility properties:

#### Core Props
- **accessibilityLabel**: Describes what the element does or contains
- **accessibilityHint**: Provides additional context about what happens when activated
- **accessibilityRole**: Defines the semantic role (button, link, header, text, etc.)
- **accessibilityState**: Indicates current state (disabled, selected, expanded, etc.)

#### Testing Props
- **testID**: Unique identifier for testing frameworks

## Components Updated

### Core Components

#### ModernButton
**File**: `components/ModernButton.tsx`

```typescript
<ModernButton
  label="Login"
  onPress={onLogin}
  accessibilityLabel="Login Button"
  accessibilityHint="Press to submit your login credentials"
  accessibilityRole="button"
  testID="login-button"
/>
```

Properties added:
- `accessibilityLabel` - defaults to button label if not provided
- `accessibilityHint` - additional context
- `accessibilityRole` - always "button"
- `accessibilityState` - tracks disabled state
- `testID` - for test automation

#### ModernTextInput
**File**: `components/ModernTextInput.tsx`

```typescript
<ModernTextInput
  label="Email"
  placeholder="Enter email"
  value={email}
  onChangeText={setEmail}
  accessibilityLabel="Email input field"
  accessibilityHint="Enter your email address"
  testID="email-input"
/>
```

Properties added:
- `accessibilityLabel` - describes input purpose
- `accessibilityHint` - includes error messages when present
- `accessibilityRole` - "text"
- `accessibilityState` - tracks disabled/editable state
- `testID` - for test automation
- Password toggle button now has proper accessibility

#### ModernText
**File**: `components/ModernText.tsx`

```typescript
<ModernText
  variant="headlineSmall"
  accessibilityRole="header"
>
  Section Title
</ModernText>
```

Properties added:
- `accessibilityRole` - can be "header" or "text" for proper semantic hierarchy

#### ModernView
**File**: `components/ModernView.tsx`

Properties added:
- `testID` - for test automation

#### TabBarIcon
**File**: `components/navigation/TabBarIcon.tsx`

Properties added:
- `accessibilityRole` - "tab" for proper navigation context

### Modal Components

#### ConfirmModal
**File**: `components/ConfirmModal.tsx`

```typescript
<ConfirmModal
  visible={visible}
  title="Confirm Action"
  text="Are you sure?"
  onConfirm={onConfirm}
  onCancel={onCancel}
  testID="confirm-dialog"
/>
```

Properties added:
- `accessibilityViewIsModal` - announces modal to screen readers
- Modal title has `accessibilityRole="header"`
- Buttons have proper `testID` for testing
- Backdrop has semantic label and role

### List Components

#### ProductCard
**File**: `components/ProductCard.tsx`

```typescript
<ProductCard
  product={product}
  onProductClick={handleClick}
/>
```

Properties added:
- Container: `accessibilityLabel` with product name and price
- Images: `accessibilityLabel` describes content
- Menu button: `accessibilityLabel` and `testID` for testing

#### ProductCardFavorite
**File**: `components/ProductCardFavorite.tsx`

Properties added:
- Container accessibility labels
- Image accessibility labels
- Proper semantic roles

### Utility Components

#### LoadingSpinner
**File**: `components/LoadingSpinner.tsx`

Properties added:
- `accessibilityLabel` - "Loading"
- `accessibilityRole` - "progressbar"

#### SelectDropdown
**File**: `components/SelectDropdown.tsx`

Properties added:
- Button: `accessibilityState={{ expanded }}` 
- Options: `accessibilityRole="menuitem"`
- `testID` on all interactive elements

## Screens Updated

### Authentication Screens

#### Login Screen
**File**: `app/screens/login.tsx`

- Username input: `accessibilityLabel`, `accessibilityHint`, `testID="login-username-input"`
- Password input: `accessibilityLabel`, `accessibilityHint`, `testID="login-password-input"`
- Login button: `accessibilityLabel`, `accessibilityHint`, `testID="login-button"`
- Signup link: `accessibilityLabel`, `accessibilityHint`, `testID="signup-button"`
- Header: `accessibilityRole="header"`

#### Register Screen
**File**: `app/screens/register.tsx`

- Email input: Accessibility labels and hints
- Password inputs: Accessibility labels and hints
- Terms/Privacy links: `accessibilityRole="link"`, `testID`
- Register button: Full accessibility props
- Login link: Full accessibility props
- Header: `accessibilityRole="header"`

## Accessibility Testing Guidelines

### Testing with Screen Readers

#### iOS VoiceOver
1. Settings > Accessibility > VoiceOver
2. Enable VoiceOver
3. Use two-finger swipe up to activate VoiceOver rotor
4. Navigate with two-finger swipes left/right
5. Double-tap to activate buttons

#### Android TalkBack
1. Settings > Accessibility > TalkBack
2. Enable TalkBack
3. Use two-finger swipe right to activate reading
4. Double-tap to activate buttons

### Testing Keyboard Navigation
1. Connect Bluetooth keyboard to device
2. Use Tab key to navigate between elements
3. Use Enter/Space to activate buttons
4. Use Arrow keys for list navigation

### Testing with Accessibility Inspector
- **iOS**: Xcode > Devices > Device > Accessibility Inspector
- **Android**: Android Studio > Profiler > Accessibility Testing

### Test Scenarios
1. **Navigation**: All interactive elements are reachable via Tab
2. **Focus**: Focus is visible and logical
3. **Labels**: All buttons and inputs have clear labels
4. **Hints**: Complex interactions have helpful hints
5. **States**: Disabled/active states are announced
6. **Errors**: Error messages are announced with inputs

## Heading Hierarchy

Proper heading hierarchy is maintained:
- **H1 (displayLarge)**: App title "LUX" on auth screens
- **H2 (headlineLarge)**: Screen titles
- **H3 (headlineMedium)**: Section headers
- **Body text**: Form labels and descriptions

Example:
```typescript
// Page title - semantic header
<ModernText variant="displayLarge" accessibilityRole="header">
  Welcome to LUX
</ModernText>

// Section header
<ModernText variant="headlineSmall" accessibilityRole="header">
  Account Settings
</ModernText>

// Regular text
<ModernText variant="bodyMedium" accessibilityRole="text">
  Enter your email below
</ModernText>
```

## Color Contrast

All color combinations meet WCAG AA standards (4.5:1 for text) through:
- Material Design 3 color system
- Tested contrast ratios in light/dark modes
- No reliance on color alone for important information

## Focus Indicators

Focus indicators are visible through:
- Material Design 3 styling
- Border changes on focus
- Opacity changes for clear feedback

## Keyboard Navigation

Complete keyboard support:
- Tab: Navigate forward
- Shift+Tab: Navigate backward
- Enter/Space: Activate buttons
- Arrow keys: Navigate lists/menus
- Escape: Close modals/dropdowns

## Error Messages

All form errors now include:
- Error message in accessible label
- Error color coding (plus text)
- Descriptive error text
- Inline hints with input

Example:
```typescript
<ModernTextInput
  error="Email is invalid"
  accessibilityHint="Error: Email is invalid. Enter a valid email address"
/>
```

## Best Practices

### Do's
✅ Provide meaningful `accessibilityLabel` values  
✅ Use `accessibilityHint` for complex interactions  
✅ Include `accessibilityRole` for semantic meaning  
✅ Add `testID` for test automation  
✅ Test with actual screen readers  
✅ Maintain color contrast ratios  
✅ Support keyboard navigation  
✅ Provide error messages inline  

### Don'ts
❌ Use color alone to convey meaning  
❌ Hide important information from screen readers  
❌ Create focus traps  
❌ Use generic labels like "button" or "click here"  
❌ Forget to announce dynamic changes  
❌ Use very small touch targets (<48x48dp)  
❌ Disable zoom functionality  

## Testing Checklist

- [ ] All buttons have accessible labels
- [ ] All inputs have accessible labels and hints
- [ ] Heading hierarchy is logical
- [ ] Focus order is logical
- [ ] Color contrast meets WCAG AA (4.5:1)
- [ ] All interactive elements have testID
- [ ] Screen reader announces all important content
- [ ] Keyboard navigation works completely
- [ ] Error messages are announced
- [ ] Modal dialogs are properly announced
- [ ] Icons have descriptive labels
- [ ] Images have alt text
- [ ] Disabled state is announced
- [ ] List items are properly grouped
- [ ] Forms can be submitted via keyboard

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [React Native Accessibility](https://reactnative.dev/docs/accessibility)
- [Material Design 3 Accessibility](https://m3.material.io/foundations/accessible-design/overview)
- [iOS VoiceOver Documentation](https://www.apple.com/accessibility/voiceover/)
- [Android TalkBack Documentation](https://support.google.com/accessibility/android/answer/6283677)

## Future Improvements

- [ ] Add accessibility labels to images (use Image component alt text)
- [ ] Implement haptic feedback for blind users
- [ ] Add voice control support
- [ ] Create accessibility preferences screen
- [ ] Add screen reader optimization for complex lists
- [ ] Implement live region announcements for dynamic content
- [ ] Test with real users with disabilities
- [ ] Document accessibility features in app help
- [ ] Monitor accessibility audit reports
- [ ] Train team on accessibility testing

## Contributing

When adding new components or screens:
1. Add accessibility props to all interactive elements
2. Test with screen readers (VoiceOver/TalkBack)
3. Verify keyboard navigation works
4. Check color contrast ratios
5. Include this checklist completion in PR
6. Reference WCAG guidelines when needed

## Contact

For accessibility questions or to report issues:
- Create issue with "accessibility" label
- Include device, OS version, screen reader used
- Describe the inaccessible element and expected behavior
