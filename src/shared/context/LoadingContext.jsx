import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

const LoadingContext = createContext();

export function LoadingProvider({ children }) {
  // Default to true to disable loading screens initially
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDisabled, setIsLoadingDisabled] = useState(true);

  // Load disabled state from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("loadingDebugDisabled");
        if (saved !== null) {
          setIsLoadingDisabled(saved === "true");
        }
      } catch (error) {
        console.warn("Error loading loading debug state:", error);
      }
    }
  }, []);

  // Save disabled state to localStorage when it changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "loadingDebugDisabled",
          isLoadingDisabled.toString(),
        );
      } catch (error) {
        console.warn("Error saving loading debug state:", error);
      }
    }
  }, [isLoadingDisabled]);

  const startLoading = useCallback(() => {
    if (!isLoadingDisabled) {
      setIsLoading(true);
    }
  }, [isLoadingDisabled]);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  const bypassLoading = useCallback(() => {
    console.log("🚀 Bypassing all loading screens");
    setIsLoading(false);

    // Aggressive DOM cleanup
    if (typeof window !== "undefined") {
      setTimeout(() => {
        // Hide common loading elements
        const selectors = [
          '[class*="loading"]',
          '[class*="Loading"]',
          '[class*="spinner"]',
          '[class*="Spinner"]',
          '[class*="loader"]',
          '[class*="Loader"]',
          '[class*="progress"]',
          '[class*="Progress"]',
          '[style*="z-index: 999"]',
          '[style*="z-index: 9999"]',
          '[style*="z-index: 99999"]',
        ];

        selectors.forEach((selector) => {
          try {
            const elements = document.querySelectorAll(selector);
            elements.forEach((el) => {
              el.style.display = "none";
              el.style.opacity = "0";
              el.style.visibility = "hidden";
              el.style.pointerEvents = "none";
            });
          } catch (e) {
            // Ignore selector errors
          }
        });

        // Enable scrolling
        document.body.style.overflow = "auto";
        document.body.style.pointerEvents = "auto";
        document.documentElement.style.overflow = "auto";
      }, 0);
    }
  }, []);

  const toggleLoadingDisabled = useCallback(() => {
    const newState = !isLoadingDisabled;
    setIsLoadingDisabled(newState);

    // If disabling loading, also stop any current loading
    if (newState) {
      setIsLoading(false);
    }

    return newState;
  }, [isLoadingDisabled]);

  // Expose global debug functions - defined AFTER all functions are declared
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.bypassLoadingScreen = bypassLoading;
      window.disableAllLoading = () => {
        console.log("🛠️ Console: Disabling all loading screens");
        setIsLoadingDisabled(true);
        setIsLoading(false);
      };
      window.enableAllLoading = () => {
        console.log("🛠️ Console: Enabling all loading screens");
        setIsLoadingDisabled(false);
      };
      window.getLoadingState = () => {
        return {
          isLoading,
          isLoadingDisabled,
          localStorageState: localStorage.getItem("loadingDebugDisabled"),
        };
      };

      console.log("🎯 Loading debug functions available:");
      console.log("   - bypassLoadingScreen()");
      console.log("   - getLoadingState()");
      console.log("   - disableAllLoading()");
      console.log("   - enableAllLoading()");
    }
  }, [bypassLoading, isLoading, isLoadingDisabled]);

  const value = {
    isLoading,
    isLoadingDisabled,
    startLoading,
    stopLoading,
    bypassLoading,
    toggleLoadingDisabled,
  };

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
}
