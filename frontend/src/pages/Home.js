
import React from "react";

import Hero from "../components/Hero";
import SearchBar from "../components/SearchBar";
import HowItWorks from "../components/HowItWorks";
import Footer from "../components/Footer";

function Home() {
  return (
    <>
      <Hero />
      <SearchBar />
      <HowItWorks />
      <Footer />
    </>
  );
}

export default Home;
