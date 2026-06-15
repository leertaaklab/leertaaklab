import React from "react";
import { doelenbankIndex } from "../data/doelenbankIndex";

export default function DoelenbankSelector() {
  console.log("INDEX:", doelenbankIndex);

  return (
    <div style={{ padding: 20 }}>
      <h2>Test</h2>
      <p>Aantal doelen: {doelenbankIndex?.length}</p>
    </div>
  );
}