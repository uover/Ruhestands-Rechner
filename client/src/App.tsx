import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { RetirementProvider } from "@/lib/retirementContext";
import { Layout } from "@/components/Layout";
import Home from "@/pages/home";
import Rechner from "@/pages/rechner";
import Vorruhestand from "@/pages/vorruhestand";
import Checkliste from "@/pages/checkliste";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/rechner" component={Rechner} />
        <Route path="/vorruhestand" component={Vorruhestand} />
        <Route path="/checkliste" component={Checkliste} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RetirementProvider>
        <Toaster />
        <Router />
      </RetirementProvider>
    </QueryClientProvider>
  );
}

export default App;
