package com.marcos.techstore.repository;

import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.domain.Perfil;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByPerfil(Perfil perfil);
}
