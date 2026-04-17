# Accessibility Quick Reference Guide

## For Developers - Quick Implementation Guide

### Adding Accessibility to a New Component

#### 1. Interactive Elements (Buttons, Pressables, TouchableOpacity)
```typescript
<ModernButton
  label="Action"
  onPress={() => handleAction()}
  accessibilityLabel="Action button" // What is this?
  accessibilityHint="Press to perform action" // What happens?
  accessibilityRole="button" // What type?
  testID="action-button" // Testing ID
/>
```

#### 2. Text Inputs
```typescript
<ModernTextInput
  label="Email"
  placeholder="Enter email"
  value={email}
  onChangeText={setEmail}
  error={emailError}
  accessibilityLabel="Email input"
  accessibilityHint={emailError ? `Error: ${emailError}` : "Enter your email"}
  testID="email-input"
/>
```

#### 3. Heading Text
```typescript
<ModernText
  variant="headlineSmall"
  accessibilityRole="header"
>
  Section Title
</ModernText>
```

#### 4. Images with Important Content
```typescript
<Image
  source={require('@/assets/image.png')}
  accessibilityLabel="Descriptive text about image"
/>
```

### Accessibility Props Reference

| Prop | Type | When to Use | Example |
|------|------|-----------|---------|
| `accessibilityLabel` | string | Always on interactive elements | `"Login button"` |
| `accessibilityHint` | string | Complex interactions or context | `"Press to submit form"` |
| `accessibilityRole` | string | Define semantic type | `"button"`, `"header"`, `"link"` |
| `accessibilityState` | object | Current state info | `{ disabled: true, expanded: false }` |
| `testID` | string | All interactive elements | `"login-button"` |

### Semantic Roles

| Role | Use For | Screen Reader Announces |
|------|---------|------------------------|
| `button` | Pressable, TouchableOpacity | "Button" + label |
| `header` | ModernText with heading variant | "Header" + text |
| `text` | Regular text content | Just the text |
| `link` | Pressable that opens URL | "Link" + label |
| `menuitem` | List items in menus/dropdowns | "Menu item" + label |
| `tab` | Tab navigation icons | "Tab" + label |
| `progressbar` | Loading spinners | "Progress bar" |

### Form Fields Pattern

```typescript
// Complete accessible form field
<View style={{ marginBottom: 16 }}>
  <ModernTextInput
    label="Password"
    placeholder="Enter password"
    value={password}
    onChangeText={setPassword}
    secureTextEntry={true}
    error={passwordError}
    icon="lock"
    rightIcon={passwordVisible ? 'eye' : 'eye-off'}
    onRightIconPress={togglePasswordVisibility}
    
    // Accessibility
    accessibilityLabel="Password"
    accessibilityHint={passwordError || "Enter your password"}
    testID="password-input"
  />
</View>
```

### Button Pattern

```typescript
// Complete accessible button
<ModernButton
  label={loading ? "Signing in..." : "Sign In"}
  onPress={handleSignIn}
  loading={loading}
  disabled={loading || !isFormValid}
  fullWidth
  
  // Accessibility
  accessibilityLabel="Sign in"
  accessibilityHint="Press to sign in with your credentials"
  testID="signin-button"
/>
```

### List Items Pattern

```typescript
// Accessible product card
<ModernView
  accessible={true}
  accessibilityLabel={`${product.name}, $${product.price}`}
  accessibilityHint="Double tap to view details"
  accessibilityRole="button"
>
  <Image
    source={{ uri: product.image }}
    accessibilityLabel={`Product image for ${product.name}`}
  />
  <ModernText>{product.name}</ModernText>
  <ModernText>{product.price}</ModernText>
</ModernView>
```

### Testing Your Accessibility

#### Quick Keyboard Test
1. Connect Bluetooth keyboard
2. Tab through all elements
3. Verify logical order
4. Test form submission

#### Quick Screen Reader Test (iOS)
1. Settings > Accessibility > VoiceOver
2. Enable VoiceOver
3. Swipe right/left to navigate
4. Double-tap to activate

#### Quick Screen Reader Test (Android)
1. Settings > Accessibility > TalkBack
2. Enable TalkBack
3. Swipe to navigate
4. Double-tap to activate

### Common Mistakes to Avoid

❌ **Don't:**
```typescript
// Missing accessibility props
<TouchableOpacity onPress={handlePress}>
  <Text>Click me</Text>
</TouchableOpacity>

// Using generic labels
<ModernButton label="Submit" />

// Forgetting error context
<ModernTextInput error="Invalid" />

// Not identifying element type
<Pressable onPress={openURL}>...</Pressable>
```

✅ **Do:**
```typescript
// Complete accessibility
<ModernButton
  label="Submit"
  onPress={handleSubmit}
  accessibilityLabel="Submit form"
  accessibilityHint="Press to submit your information"
  testID="submit-button"
/>

// Include error in hint
<ModernTextInput
  error="Invalid email"
  accessibilityHint="Error: Invalid email format"
  testID="email-input"
/>

// Identify as button/link
<Pressable accessibilityRole="link">
  <ModernText>Open Link</ModernText>
</Pressable>
```

### Checklist for New Features

Before marking a feature complete:

- [ ] All buttons have `accessibilityLabel` and `accessibilityHint`
- [ ] All inputs have `accessibilityLabel` and error hints
- [ ] All `accessibilityRole` values are set correctly
- [ ] All interactive elements have `testID`
- [ ] Headers use `accessibilityRole="header"`
- [ ] Error messages are in accessibility hints
- [ ] Form can be submitted via keyboard + Enter
- [ ] Tab order follows visual order
- [ ] Focus is always visible
- [ ] Color is not the only way to convey info
- [ ] Tested with at least VoiceOver

### Accessibility Props by Component

#### ModernButton
```typescript
interface ModernButtonProps {
  accessibilityLabel?: string;      // Defaults to label
  accessibilityHint?: string;
  testID?: string;
  // Role is always 'button'
  // State tracks disabled prop
}
```

#### ModernTextInput
```typescript
interface ModernTextInputProps {
  accessibilityLabel?: string;      // Defaults to label + placeholder
  accessibilityHint?: string;       // Include error if present
  testID?: string;
  // Role is always 'text'
  // State tracks disabled + editable
}
```

#### ModernText
```typescript
interface ModernTextProps {
  accessibilityRole?: 'header' | 'text';
  // Use 'header' for headings
  // Omit or use 'text' for body
}
```

#### ModernView
```typescript
interface ModernViewProps {
  testID?: string;
  accessible?: boolean;             // For containers
  accessibilityLabel?: string;      // For containers
  accessibilityHint?: string;       // For containers
}
```

### Resources

- **Full Guide**: See ACCESSIBILITY.md
- **Implementation Summary**: See ACCESSIBILITY_IMPLEMENTATION_SUMMARY.md
- **React Native Docs**: https://reactnative.dev/docs/accessibility
- **Material Design 3**: https://m3.material.io/foundations/accessible-design/overview
- **WCAG Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/

### Support

For questions about accessibility:
1. Check ACCESSIBILITY.md for detailed information
2. Review existing implementations in similar components
3. Reference WCAG 2.1 guidelines for standard patterns
4. Test with actual screen readers (VoiceOver/TalkBack)
5. Create issue with "accessibility" label for team discussion

---

**Last Updated**: April 18, 2026  
**Phase**: 6 (Post-Modal Modernization)  
**Status**: ✅ Complete - Ready for implementation in new features
