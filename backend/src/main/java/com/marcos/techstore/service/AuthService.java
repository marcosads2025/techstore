package com.marcos.techstore.service;

import com.marcos.techstore.domain.Perfil;
import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.dto.AuthDtos.AuthResponse;
import com.marcos.techstore.dto.AuthDtos.LoginRequest;
import com.marcos.techstore.dto.AuthDtos.RegistroRequest;
import com.marcos.techstore.dto.AuthDtos.UsuarioResponse;
import com.marcos.techstore.exception.RegraDeNegocioException;
import com.marcos.techstore.repository.UsuarioRepository;
import com.marcos.techstore.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse registrar(RegistroRequest request) {
        String email = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(email)) {
            throw new RegraDeNegocioException("Ja existe uma conta com este e-mail");
        }
        Usuario usuario = Usuario.builder()
                .nome(request.nome().trim())
                .email(email)
                .senha(passwordEncoder.encode(request.senha()))
                .perfil(Perfil.USER)
                .criadoEm(LocalDateTime.now())
                .build();
        usuarioRepository.save(usuario);
        return montarResposta(usuario);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.senha()));
        Usuario usuario = usuarioRepository.findByEmail(email).orElseThrow();
        return montarResposta(usuario);
    }

    private AuthResponse montarResposta(Usuario usuario) {
        return new AuthResponse(jwtService.gerarToken(usuario), "Bearer", UsuarioResponse.de(usuario));
    }
}
