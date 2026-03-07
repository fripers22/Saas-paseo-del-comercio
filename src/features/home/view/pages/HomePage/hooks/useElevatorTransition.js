/**
 * Hook para manejar transiciones del ascensor
 */
import { useState, useCallback, useRef, useEffect } from "react";

const EXIT_DURATION = 300;
const ELEVATOR_DURATION = 1200;

export const useElevatorTransition = () => {
  const transitionTimersRef = useRef({ exit: null, elevator: null, enter: null });
  const [pisoActual, setPisoActual] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = localStorage.getItem('home_piso_actual');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [displayedFloor, setDisplayedFloor] = useState(() => {
    if (typeof window === 'undefined') return 1;
    const saved = localStorage.getItem('home_piso_actual');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionPhase, setTransitionPhase] = useState('idle');
  const [moveDirection, setMoveDirection] = useState('down');
  const [showElevator, setShowElevator] = useState(false);
  const [showPulse, setShowPulse] = useState(true);

  // Guardar piso en localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('home_piso_actual', pisoActual.toString());
    }
  }, [pisoActual]);

  // Desactivar palpito después de 3 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPulse(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const startElevatorTransition = useCallback((targetFloor, direction) => {
    if (pisoActual === targetFloor && !showElevator) return;

    if (transitionTimersRef.current.exit) {
      clearTimeout(transitionTimersRef.current.exit);
    }
    if (transitionTimersRef.current.elevator) {
      clearTimeout(transitionTimersRef.current.elevator);
    }
    if (transitionTimersRef.current.enter) {
      clearTimeout(transitionTimersRef.current.enter);
    }

    setMoveDirection(direction);
    setIsTransitioning(true);
    setTransitionPhase('exit');
    setShowElevator(false);

    transitionTimersRef.current.exit = setTimeout(() => {
      setPisoActual(targetFloor);
      setDisplayedFloor(targetFloor);
      setTransitionPhase('enter');
      setShowElevator(true);

      transitionTimersRef.current.elevator = setTimeout(() => {
        setShowElevator(false);
      }, ELEVATOR_DURATION);

      transitionTimersRef.current.enter = setTimeout(() => {
        setTransitionPhase('idle');
        setIsTransitioning(false);
      }, EXIT_DURATION);
    }, EXIT_DURATION);
  }, [pisoActual, showElevator]);

  const handlePrevClick = useCallback(() => {
    if (pisoActual === 1 && !showElevator) return;
    startElevatorTransition(1, 'down');
  }, [pisoActual, showElevator, startElevatorTransition]);

  const handleNextClick = useCallback(() => {
    if (pisoActual === 2 && !showElevator) return;
    startElevatorTransition(2, 'up');
  }, [pisoActual, showElevator, startElevatorTransition]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (transitionTimersRef.current.exit) clearTimeout(transitionTimersRef.current.exit);
      if (transitionTimersRef.current.elevator) clearTimeout(transitionTimersRef.current.elevator);
      if (transitionTimersRef.current.enter) clearTimeout(transitionTimersRef.current.enter);
    };
  }, []);

  return {
    pisoActual,
    displayedFloor,
    isTransitioning,
    transitionPhase,
    moveDirection,
    showElevator,
    showPulse,
    setShowPulse,
    startElevatorTransition,
    handlePrevClick,
    handleNextClick,
  };
};
