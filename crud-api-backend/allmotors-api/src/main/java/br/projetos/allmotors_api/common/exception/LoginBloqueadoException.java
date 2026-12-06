package br.projetos.allmotors_api.common.exception;

public class LoginBloqueadoException extends RuntimeException {

    public LoginBloqueadoException() {
        super("Muitas tentativas de login. Aguarde 10 minutos.");
    }
}
