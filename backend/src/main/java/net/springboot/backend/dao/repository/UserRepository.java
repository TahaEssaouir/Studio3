package net.springboot.backend.dao.repository;

import net.springboot.backend.dao.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByPhone(String phone);
    // 🔍 Recherches partielles insensibles à la casse
    List<User> findByFullNameContainingIgnoreCase(String fullName);
    List<User> findByEmailContainingIgnoreCase(String email);
    List<User> findByPhoneContaining(String phone);



}
