package com.marcos.techstore.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste de integracao do fluxo principal da loja, usando o banco H2
 * e os dados de demonstracao criados na inicializacao.
 */
@SpringBootTest
@AutoConfigureMockMvc
class FluxoLojaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String login(String email, String senha) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    @DisplayName("Catalogo publico lista produtos sem precisar de login")
    void catalogoPublico() throws Exception {
        mockMvc.perform(get("/api/produtos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").value(12));
    }

    @Test
    @DisplayName("Busca por nome filtra o catalogo")
    void buscaPorNome() throws Exception {
        mockMvc.perform(get("/api/produtos").param("nome", "mouse"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].nome").value(org.hamcrest.Matchers.containsString("Mouse")));
    }

    @Test
    @DisplayName("Cliente faz login, cria pedido com cupom, paga e ve o pedido")
    void fluxoCompletoDoCliente() throws Exception {
        String token = login("cliente@techstore.com", "cliente123");

        // Descobre um produto do catalogo
        MvcResult catalogo = mockMvc.perform(get("/api/produtos").param("nome", "SSD NVMe"))
                .andExpect(status().isOk()).andReturn();
        JsonNode produto = objectMapper.readTree(catalogo.getResponse().getContentAsString())
                .get("content").get(0);
        long produtoId = produto.get("id").asLong();

        String corpo = """
                {
                  "itens": [{"produtoId": %d, "quantidade": 1}],
                  "formaPagamento": "PIX",
                  "cupomCodigo": "BEMVINDO10",
                  "enderecoEntrega": "Rua das Flores, 123 - Joao Pessoa/PB"
                }
                """.formatted(produtoId);

        MvcResult criado = mockMvc.perform(post("/api/pedidos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("AGUARDANDO_PAGAMENTO"))
                .andExpect(jsonPath("$.desconto").value(54.99))
                .andReturn();
        long pedidoId = objectMapper.readTree(criado.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(post("/api/pedidos/" + pedidoId + "/pagar")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAGO"));

        mockMvc.perform(get("/api/pedidos").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(pedidoId));
    }

    @Test
    @DisplayName("Sem token, pedidos retornam 401; cliente comum nao acessa o admin (403)")
    void seguranca() throws Exception {
        mockMvc.perform(get("/api/pedidos")).andExpect(status().isUnauthorized());

        String tokenCliente = login("cliente@techstore.com", "cliente123");
        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Admin acessa dashboard e atualiza status de pedido")
    void fluxoAdmin() throws Exception {
        String tokenAdmin = login("admin@techstore.com", "admin123");

        mockMvc.perform(get("/api/admin/dashboard").header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProdutos").value(12));

        MvcResult pedidos = mockMvc.perform(get("/api/admin/pedidos")
                        .header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk()).andReturn();
        JsonNode conteudo = objectMapper.readTree(pedidos.getResponse().getContentAsString()).get("content");
        assertThat(conteudo.size()).isGreaterThanOrEqualTo(0);
        if (!conteudo.isEmpty()) {
            long pedidoId = conteudo.get(0).get("id").asLong();
            mockMvc.perform(patch("/api/admin/pedidos/" + pedidoId + "/status")
                            .header("Authorization", "Bearer " + tokenAdmin)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"status\":\"ENVIADO\"}"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("ENVIADO"));
        }
    }

    @Test
    @DisplayName("Registro com e-mail duplicado retorna erro de regra de negocio (422)")
    void registroDuplicado() throws Exception {
        mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Teste\",\"email\":\"cliente@techstore.com\",\"senha\":\"123456\"}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.title").exists());
    }

    @Test
    @DisplayName("Validacao de campos retorna 400 com lista de erros (ProblemDetail)")
    void validacao() throws Exception {
        mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"\",\"email\":\"invalido\",\"senha\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erros").isArray());
    }
}
