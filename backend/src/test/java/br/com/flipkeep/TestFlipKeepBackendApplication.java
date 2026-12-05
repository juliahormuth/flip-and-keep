package br.com.flipkeep;

import org.springframework.boot.SpringApplication;

public class TestFlipKeepBackendApplication {

	public static void main(String[] args) {
		SpringApplication.from(FlipKeepBackendApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
