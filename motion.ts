import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

// True when the phone is set to "reduce motion": endless animations stay still.
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce, () => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

// A value that repeats `steps` for as long as `active` is true, and rests at 0.
export function useLoop(active: boolean, steps: (v: Animated.Value) => Animated.CompositeAnimation[]): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;
  const makeSteps = useRef(steps);
  const still = useReduceMotion();
  useEffect(() => {
    if (!active || still) return;
    const loop = Animated.loop(Animated.sequence(makeSteps.current(value)));
    loop.start();
    return () => {
      loop.stop();
      value.setValue(0);
    };
  }, [active, still, value]);
  return value;
}

// A value that springs from 0 to 1 once, when the component appears.
export function usePop(delay = 0, friction = 5): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const pop = Animated.spring(value, { toValue: 1, friction, tension: 120, delay, useNativeDriver: true });
    pop.start();
    return () => pop.stop();
  }, [value, delay, friction]);
  return value;
}
