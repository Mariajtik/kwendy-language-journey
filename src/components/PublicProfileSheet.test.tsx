import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PublicProfileSheet } from "./PublicProfileSheet";

const USER_ID = "11111111-1111-1111-1111-111111111111";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: vi.fn((name: string, params?: any) => {
      if (name === "get_public_profiles") {
        const ids = params?._ids ?? [];
        const data = ids.includes(USER_ID)
          ? [
              {
                id: USER_ID,
                nome: "Ana Teste",
                avatar_url: null,
                provincia: null,
                pais: null,
                created_at: "2026-10-01T00:00:00.000Z",
              },
            ]
          : [];
        return Promise.resolve({ data, error: null });
      }
      if (name === "listar_ranking") {
        return Promise.resolve({
          data: [{ user_id: USER_ID, nome: "Ana Teste", avatar_url: null, xp: 120, ofensiva: 5 }],
          error: null,
        });
      }
      return Promise.resolve({ data: null, error: null });
    }),
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      delete: vi.fn().mockReturnThis(),
    })),
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "me-user", user_metadata: {} } }),
}));

describe("PublicProfileSheet", () => {
  it("renders an accessible dialog with a title", async () => {
    render(<PublicProfileSheet userId={USER_ID} open={true} onOpenChange={vi.fn()} />);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Perfil de Ana Teste")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("120")).toBeInTheDocument();
      expect(screen.getByText("5")).toBeInTheDocument();
    });
  });

  it("moves focus into the dialog on open", async () => {
    render(<PublicProfileSheet userId={USER_ID} open={true} onOpenChange={vi.fn()} />);
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });

  it("dismisses on Escape and calls onOpenChange(false)", async () => {
    const onOpenChange = vi.fn();
    render(<PublicProfileSheet userId={USER_ID} open={true} onOpenChange={onOpenChange} />);
    await screen.findByRole("dialog");
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it("resets displayed data between users", async () => {
    const { rerender } = render(
      <PublicProfileSheet userId={USER_ID} open={true} onOpenChange={vi.fn()} />,
    );
    await screen.findByText("Ana Teste");
    const otherId = "22222222-2222-2222-2222-222222222222";
    rerender(<PublicProfileSheet userId={otherId} open={true} onOpenChange={vi.fn()} />);
    await waitFor(() => {
      expect(screen.queryByText("Ana Teste")).not.toBeInTheDocument();
    });
  });
});