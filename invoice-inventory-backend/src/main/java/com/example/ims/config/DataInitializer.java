package com.example.ims.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.ims.entity.Role;
import com.example.ims.entity.User;
import com.example.ims.entity.enums.RoleName;
import com.example.ims.repository.RoleRepository;
import com.example.ims.repository.UserRepository;

import lombok.RequiredArgsConstructor;

/** Runs at startup: creates the two roles and a default admin + staff user if they do not exist. */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        for (RoleName name : RoleName.values()) {
            if (roleRepository.findByName(name).isEmpty()) {
                roleRepository.save(new Role(name));
            }
        }
        createUserIfMissing("admin", "admin123", "System Admin", "admin@example.com", RoleName.ROLE_ADMIN);
        createUserIfMissing("staff", "staff123", "Store Staff", "staff@example.com", RoleName.ROLE_STAFF);
    }

    private void createUserIfMissing(String username, String rawPassword, String fullName,
                                     String email, RoleName roleName) {
        if (userRepository.existsByUsername(username)) {
            return;
        }
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setFullName(fullName);
        user.setEmail(email);
        user.setRole(roleRepository.findByName(roleName).orElseThrow());
        userRepository.save(user);
        log.warn("Created default user '{}' with password '{}' - CHANGE IT before real use!", username, rawPassword);
    }
}
