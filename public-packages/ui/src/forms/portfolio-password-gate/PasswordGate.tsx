"use client";

import { useState } from "react";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import { useUiText } from "../../layout/locale";
import { TextField } from "../text-field";
import { passwordGateStyles } from "./styles";
import type { PasswordGateProps } from "./types";

export function PasswordGate({ unlock }: PasswordGateProps) {
  const uiText = useUiText("passwordGate");

  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Card asChild className={passwordGateStyles.root} interaction="static">
      <div id="admin-content">
        <h1 className={passwordGateStyles.title}>
          {uiText("portfolioProtected", "This portfolio is protected")}
        </h1>
        <p className={passwordGateStyles.text}>
          {uiText(
            "description",
            "Enter the password shared by its owner to view the portfolio and CV. Access lasts one hour.",
          )}
        </p>
        <form
          className={passwordGateStyles.form}
          onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              await unlock(password);
              setPassword("");
            } catch (reason) {
              setError(
                reason instanceof Error
                  ? reason.message
                  : uiText("couldNotUnlockPortfolio", "Could not unlock this portfolio."),
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <TextField
            autoComplete="current-password"
            disabled={busy}
            label={uiText("portfolioPassword", "Portfolio password")}
            maxLength={128}
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
          {error && <p role="alert">{error}</p>}
          <Button disabled={busy || !password} type="submit">
            {busy
              ? uiText("unlocking", "Unlocking…")
              : uiText("unlockPortfolio", "Unlock portfolio")}
          </Button>
        </form>
      </div>
    </Card>
  );
}
