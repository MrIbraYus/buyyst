import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { firebase } from "../lib/firebase";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const use = (project: string) => {
  vi.stubEnv("FIREBASE_PROJECT_ID", project);
  vi.stubEnv("FIREBASE_CLIENT_EMAIL", `server@${project}.iam.gserviceaccount.com`);
  vi.stubEnv("FIREBASE_PRIVATE_KEY", privateKey.replace(/\n/g, "\\n"));
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "key");
};

describe("changing the Firebase settings", () => {
  it("moves a running server to the new project", () => {
    use("first-project");
    expect(firebase()!.auth.app.options.projectId).toBe("first-project");
    use("second-project");
    expect(firebase()!.auth.app.options.projectId).toBe("second-project");
    vi.unstubAllEnvs();
  });
});
