package com.marcos.techstore.dto;

import com.marcos.techstore.domain.Perfil;
import com.marcos.techstore.domain.Usuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegistroRequest(
            @NotBlank(message = "Nome e obrigatorio") @Size(max = 120) String nome,
            @NotBlank(message = "E-mail e obrigatorio") @Email(message = "E-mail invalido") String email,
            @NotBlank(message = "Senha e obrigatoria") @Size(min = 6, max = 72, message = "Senha deve ter entre 6 e 72 caracteres") String senha) {
    }

    public record LoginRequest(
            @NotBlank(message = "E-mail e obrigatorio") @Email(message = "E-mail invalido") String email,
            @NotBlank(message = "Senha e obrigatoria") String senha) {
    }

    public record UsuarioResponse(Long id, String nome, String email, Perfil perfil) {
        public static UsuarioResponse de(Usuario u) {
            return new UsuarioResponse(u.getId(), u.getNome(), u.getEmail(), u.getPerfil());
        }
    }

    public record AuthResponse(String token, String tipo, UsuarioResponse usuario) {
    }
}
