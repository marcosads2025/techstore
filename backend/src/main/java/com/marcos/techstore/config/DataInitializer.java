package com.marcos.techstore.config;

import com.marcos.techstore.domain.Categoria;
import com.marcos.techstore.domain.Cupom;
import com.marcos.techstore.domain.Perfil;
import com.marcos.techstore.domain.Produto;
import com.marcos.techstore.domain.Usuario;
import com.marcos.techstore.repository.CategoriaRepository;
import com.marcos.techstore.repository.CupomRepository;
import com.marcos.techstore.repository.ProdutoRepository;
import com.marcos.techstore.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Popula o banco com dados de demonstração na primeira execucao
 * (somente se ainda não houver usuários), para a loja ja abrir funcionando.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProdutoRepository produtoRepository;
    private final CupomRepository cupomRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            return;
        }
        log.info("Banco vazio: criando dados de demonstração da TechStore...");

        usuarioRepository.saveAll(List.of(
                Usuario.builder().nome("Administrador").email("admin@techstore.com")
                        .senha(passwordEncoder.encode("admin123")).perfil(Perfil.ADMIN)
                        .criadoEm(LocalDateTime.now()).build(),
                Usuario.builder().nome("Cliente Demonstração").email("cliente@techstore.com")
                        .senha(passwordEncoder.encode("cliente123")).perfil(Perfil.USER)
                        .criadoEm(LocalDateTime.now()).build()));

        Categoria notebooks = categoria("Notebooks", "Notebooks para trabalho, estudo e jogos");
        Categoria celulares = categoria("Celulares", "Smartphones e acessorios");
        Categoria periféricos = categoria("Periféricos", "Teclados, mouses, headsets e monitores");
        Categoria componentes = categoria("Componentes", "Hardware para montar e atualizar o PC");
        categoriaRepository.saveAll(List.of(notebooks, celulares, periféricos, componentes));

        produtoRepository.saveAll(List.of(
                produto("Notebook Gamer 15.6 pol. RTX 4060, 16GB RAM, SSD 512GB",
                        "Processador de última geração, tela 144Hz e placa de vídeo dedicada para jogos e trabalho pesado.",
                        "5499.90", 12, notebooks),
                produto("Notebook Ultrafino 14 pol. 16GB RAM, SSD 512GB",
                        "Leve (1,3 kg), bateria de longa duracao e tela Full HD antirreflexo. Ideal para o dia a dia.",
                        "3299.90", 20, notebooks),
                produto("Smartphone 256GB, Câmera 50MP, Tela AMOLED 120Hz",
                        "Câmera tripla com modo noturno, carregamento rápido e resistência a água.",
                        "2199.90", 35, celulares),
                produto("Smartphone 128GB, Bateria 5000mAh",
                        "Ótimo custo-beneficio: tela grande, bateria para o dia todo e dual chip.",
                        "1199.90", 50, celulares),
                produto("Teclado Mecânico RGB Switch Red ABNT2",
                        "Switches mecânicos silenciosos, keycaps PBT e iluminação RGB personalizável.",
                        "349.90", 80, periféricos),
                produto("Mouse Gamer 26000 DPI sem fio",
                        "Sensor óptico de alta precisão, bateria recarregável e apenas 63g.",
                        "299.90", 120, periféricos),
                produto("Headset Gamer com Microfone Removível",
                        "Audio 7.1 virtual, almofadas de espuma com memoria e microfone com cancelamento de ruído.",
                        "429.90", 60, periféricos),
                produto("Monitor 27 pol. QHD 165Hz IPS",
                        "Resolução 2560x1440, 1ms de resposta e suporte com ajuste de altura.",
                        "1599.90", 25, periféricos),
                produto("SSD NVMe 1TB PCIe 4.0",
                        "Leitura ate 7000 MB/s. O upgrade que mais acelera qualquer computador.",
                        "549.90", 90, componentes),
                produto("Memória RAM 16GB DDR4 3200MHz",
                        "Modulo unico de 16GB com dissipador de calor, ideal para jogos e multitarefa.",
                        "279.90", 140, componentes),
                produto("Placa de Vídeo 12GB GDDR6",
                        "Desempenho de sobra para jogos em 1440p e criacao de conteudo.",
                        "2899.90", 15, componentes),
                produto("Fonte 650W 80 Plus Bronze",
                        "Certificação de eficiência, cabos flat e proteções completas para o seu PC.",
                        "399.90", 70, componentes)));

        cupomRepository.saveAll(List.of(
                Cupom.builder().codigo("BEMVINDO10").percentualDesconto(new BigDecimal("10.00")).ativo(true).build(),
                Cupom.builder().codigo("TECH15").percentualDesconto(new BigDecimal("15.00")).ativo(true).build()));

        log.info("Dados de demonstração criados: admin@techstore.com / cliente@techstore.com");
    }

    private Categoria categoria(String nome, String descricao) {
        return Categoria.builder().nome(nome).descricao(descricao).build();
    }

    private Produto produto(String nome, String descricao, String preco, int estoque, Categoria categoria) {
        return Produto.builder()
                .nome(nome)
                .descricao(descricao)
                .preco(new BigDecimal(preco))
                .estoque(estoque)
                .imagemUrl(null)
                .ativo(true)
                .categoria(categoria)
                .criadoEm(LocalDateTime.now())
                .build();
    }
}
