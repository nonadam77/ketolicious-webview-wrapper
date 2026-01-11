import React, { useEffect, useRef, useState } from "react";
import { Platform, View, BackHandler, Linking, SafeAreaView, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";

const START_URL = "https://www.ketolicious.ro/magazin";
const ALLOWED_HOSTS = ["ketolicious.ro", "www.ketolicious.ro"];

function isAllowed(url) {
  try {
    const u = new URL(url);
    return ALLOWED_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

export default function App() {
  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.location.replace(START_URL);
    }
  }, []);

  if (Platform.OS === "web") return <View />;

  const webRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onBackPress = () => {
      if (canGoBack && webRef.current) {
        webRef.current.goBack();
        return true;
      }
      return false;
    };

    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => sub.remove();
  }, [canGoBack]);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {loading ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" />
        </View>
      ) : null}

      <WebView
        ref={webRef}
        source={{ uri: START_URL }}
        startInLoadingState
        onLoadEnd={() => setLoading(false)}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        setSupportMultipleWindows={false}
        onNavigationStateChange={(navState) => setCanGoBack(navState.canGoBack)}
        onShouldStartLoadWithRequest={(req) => {
          const url = req.url || "";

          if (url.startsWith("tel:") || url.startsWith("mailto:") || url.startsWith("whatsapp:")) {
            Linking.openURL(url);
            return false;
          }

          if (!isAllowed(url)) {
            Linking.openURL(url);
            return false;
          }

          return true;
        }}
      />
    </SafeAreaView>
  );
}