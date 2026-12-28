import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '../haptics';
import { CircleAlert, CircleCheck } from '../icons';
import { useTheme } from '../theme/ThemeProvider';
import { MAX_WIDTH, motion, radius, space } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

type Toast = { text: string; tone?: 'good' | 'bad'; action?: { label: string; onPress: () => void } };
type Question = {
  title: string;
  text?: string;
  /** The button that does it, for example "Delete". */
  confirm: string;
  cancel?: string;
  danger?: boolean;
};

type Feedback = { toast: (toast: Toast) => void; confirm: (question: Question) => Promise<boolean> };

const FeedbackContext = createContext<Feedback | null>(null);

/** Long enough to read, and longer when there is something to tap. */
const SHORT = 3000;
const LONG = 6000;

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(Toast & { key: number }) | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const answer = useRef<(yes: boolean) => void>(undefined);
  const count = useRef(0);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.action ? LONG : SHORT);
    return () => clearTimeout(timer);
  }, [toast]);

  const show = useCallback((next: Toast) => {
    if (next.tone === 'bad') haptics.warning();
    else haptics.success();
    setToast({ ...next, key: ++count.current });
  }, []);

  const confirm = useCallback(
    (next: Question) =>
      new Promise<boolean>((resolve) => {
        answer.current?.(false); // a question that is replaced counts as "no"
        answer.current = resolve;
        if (next.danger) haptics.warning();
        setQuestion(next);
      }),
    [],
  );

  function close(yes: boolean) {
    answer.current?.(yes);
    answer.current = undefined;
    setQuestion(null);
  }

  const value = useMemo(() => ({ toast: show, confirm }), [show, confirm]);
  return (
    <FeedbackContext value={value}>
      {children}
      {toast ? <ToastView key={toast.key} toast={toast} onClose={() => setToast(null)} /> : null}
      {question ? <Dialog question={question} onAnswer={close} /> : null}
    </FeedbackContext>
  );
}

function useFeedback(): Feedback {
  const value = use(FeedbackContext);
  if (!value) throw new Error('This needs a KitProvider above it');
  return value;
}

/** A short message that goes away by itself. With an action it is the place for "Undo". */
export const useToast = () => useFeedback().toast;

/** Asks before something is lost for good: `if (await confirm({ ... }))`. */
export const useConfirm = () => useFeedback().confirm;

function ToastView({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bad = toast.tone === 'bad';
  const Icon = bad ? CircleAlert : CircleCheck;
  return (
    <View pointerEvents="box-none" style={[styles.toastPlace, { bottom: insets.bottom + 84 }]}>
      <Animated.View
        entering={FadeInDown.duration(motion.normal)}
        exiting={FadeOutDown.duration(motion.fast)}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.toast, { backgroundColor: colors.ink }]}
      >
        <Icon size={20} color={colors.card} />
        <Text variant="strong" color={colors.card} style={{ flex: 1, fontSize: 15 }}>{toast.text}</Text>
        {toast.action ? (
          <Button
            small
            label={toast.action.label}
            onPress={() => {
              toast.action?.onPress();
              onClose();
            }}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

function Dialog({ question, onAnswer }: { question: Question; onAnswer: (yes: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={() => onAnswer(false)}>
      <Animated.View entering={FadeIn.duration(motion.fast)} exiting={FadeOut} style={[styles.dialogPlace, { backgroundColor: colors.scrim }]}>
        <Pressable accessible={false} aria-hidden tabIndex={-1} onPress={() => onAnswer(false)} style={StyleSheet.absoluteFill} />
        <Animated.View
          entering={ZoomIn.duration(motion.normal).withInitialValues({ transform: [{ scale: 0.94 }] })}
          accessibilityViewIsModal
          role="alertdialog"
          aria-label={question.title}
          style={[styles.dialog, { backgroundColor: colors.raised }]}
        >
          <Text variant="heading" accessibilityRole="header">{question.title}</Text>
          {question.text ? <Text mute>{question.text}</Text> : null}
          <View style={styles.answers}>
            <Button kind="quiet" label={question.cancel ?? 'Cancel'} onPress={() => onAnswer(false)} style={{ flex: 1 }} />
            <Button kind={question.danger ? 'danger' : 'main'} label={question.confirm} onPress={() => onAnswer(true)} style={{ flex: 1 }} />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  toastPlace: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: space.l },
  toast: { width: '100%', maxWidth: MAX_WIDTH - 40, minHeight: 56, borderRadius: radius.m, paddingVertical: space.s, paddingHorizontal: space.l, gap: space.m, flexDirection: 'row', alignItems: 'center', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)' },
  dialogPlace: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  dialog: { width: '100%', maxWidth: 400, borderRadius: radius.xl, padding: space.xl, gap: space.m },
  answers: { flexDirection: 'row', gap: space.s, marginTop: space.s },
});
