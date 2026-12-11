package br.projetos.allmotors_api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:allmotors-test",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.flyway.enabled=false",
        "api.security.token.secret=test-secret-at-least-32-characters",
        "api.security.token.expiration-ms=7200000",
        "app.cors.allowed-origins=http://localhost:5173"
})
class AllmotorsApiApplicationTests {

	@Test
	void contextLoads() {
	}

}