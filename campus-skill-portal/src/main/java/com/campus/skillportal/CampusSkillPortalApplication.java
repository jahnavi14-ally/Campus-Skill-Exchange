package com.campus.skillportal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;
@EnableScheduling
@SpringBootApplication
public class CampusSkillPortalApplication {

	public static void main(String[] args) {
		SpringApplication.run(CampusSkillPortalApplication.class, args);
	}

}
