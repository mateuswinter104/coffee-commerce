import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthField } from "@/components/AuthField";

/** O campo é controlado; este wrapper faz o papel do formulário. */
function ControlledField(props: Partial<React.ComponentProps<typeof AuthField>>) {
  const [value, setValue] = useState("");
  return (
    <AuthField label="E-mail" name="email" value={value} onChange={setValue} {...props} />
  );
}

describe("AuthField", () => {
  it("associa o label ao input", () => {
    render(<ControlledField />);

    expect(screen.getByLabelText("E-mail")).toHaveAttribute("name", "email");
  });

  it("gera ids únicos para campos repetidos na mesma tela", () => {
    render(
      <>
        <ControlledField label="Senha" name="password" type="password" />
        <ControlledField label="Confirmar senha" name="password_confirmation" type="password" />
      </>,
    );

    const senha = screen.getByLabelText("Senha");
    const confirmacao = screen.getByLabelText("Confirmar senha");

    expect(senha.id).not.toBe(confirmacao.id);
  });

  it("repassa o que a pessoa digita", async () => {
    const user = userEvent.setup();
    render(<ControlledField />);

    await user.type(screen.getByLabelText("E-mail"), "ana@cafe.test");

    expect(screen.getByLabelText("E-mail")).toHaveValue("ana@cafe.test");
  });

  it("mostra o erro do Laravel e marca o campo como inválido", () => {
    render(<ControlledField errors={["Este e-mail já está em uso."]} />);

    const input = screen.getByLabelText("E-mail");
    expect(input).toHaveAttribute("aria-invalid", "true");
    // O erro é anunciado por leitores de tela via aria-describedby.
    expect(input).toHaveAccessibleDescription("Este e-mail já está em uso.");
  });

  it("mostra a dica quando não há erro", () => {
    render(<ControlledField hint="Mínimo de 8 caracteres." />);

    expect(screen.getByText("Mínimo de 8 caracteres.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "false");
  });

  it("o erro tem prioridade sobre a dica", () => {
    render(<ControlledField hint="Mínimo de 8 caracteres." errors={["Senha muito curta."]} />);

    expect(screen.getByText("Senha muito curta.")).toBeInTheDocument();
    expect(screen.queryByText("Mínimo de 8 caracteres.")).not.toBeInTheDocument();
  });
});
