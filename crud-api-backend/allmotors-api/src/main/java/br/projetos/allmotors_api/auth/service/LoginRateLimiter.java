package br.projetos.allmotors_api.auth.service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

import br.projetos.allmotors_api.common.exception.LoginBloqueadoException;

@Component
public class LoginRateLimiter {

    private static final int MAX_TENTATIVAS = 5;
    private static final long JANELA_SEGUNDOS = 600;

    private record Tentativa(int contagem, Instant expiraEm) {
    }

    private final Map<String, Tentativa> tentativas = new ConcurrentHashMap<>();
    private Instant proximaLimpeza = Instant.EPOCH;

    public synchronized void verificarBloqueio(String... chaves) {
        Instant agora = Instant.now();
        limparExpiradas(agora);
        for (String chave : chaves) {
            Tentativa atual = tentativas.get(chave);
            if (atual != null && !agora.isBefore(atual.expiraEm())) {
                tentativas.remove(chave);
            } else if (atual != null && atual.contagem() >= MAX_TENTATIVAS) {
                throw new LoginBloqueadoException();
            }
        }
    }

    public synchronized void registrarFalha(String... chaves) {
        Instant agora = Instant.now();
        for (String chave : chaves) {
            tentativas.compute(chave, (key, atual) -> {
                if (atual == null || !agora.isBefore(atual.expiraEm())) {
                    return new Tentativa(1, agora.plusSeconds(JANELA_SEGUNDOS));
                }
                return new Tentativa(atual.contagem() + 1, atual.expiraEm());
            });
        }
    }

    public synchronized void limpar(String... chaves) {
        for (String chave : chaves) {
            tentativas.remove(chave);
        }
    }

    private void limparExpiradas(Instant agora) {
        if (agora.isBefore(proximaLimpeza)) {
            return;
        }
        tentativas.entrySet().removeIf(entry -> !agora.isBefore(entry.getValue().expiraEm()));
        proximaLimpeza = agora.plusSeconds(60);
    }
}
