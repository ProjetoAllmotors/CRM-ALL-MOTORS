package br.projetos.allmotors_api.pedido.controller;

import java.util.UUID;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import br.projetos.allmotors_api.pedido.service.PedidoService;
import br.projetos.allmotors_api.usuario.model.Usuario;
import br.projetos.allmotors_api.pedido.dto.PedidoResposta;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService service;

    @GetMapping
    public ResponseEntity<List<PedidoResposta>> listar(
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(service.listar(autenticado));
    }

    @PostMapping("/fechar")
    public ResponseEntity<PedidoResposta> fechar(
            @RequestParam UUID propostaId,
            @RequestParam String formaPagamento,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(PedidoResposta.from(service.fecharPedido(propostaId, formaPagamento, autenticado)));
    }

    @PostMapping("/{pedidoId}/entrega")
    public ResponseEntity<PedidoResposta> confirmarEntrega(
            @PathVariable UUID pedidoId,
            @AuthenticationPrincipal Usuario autenticado) {
        return ResponseEntity.ok(PedidoResposta.from(service.confirmarEntrega(pedidoId, autenticado)));
    }
}
