package com.example.springapp.service;

import com.example.springapp.model.User;
import com.example.springapp.model.Booking;
import com.example.springapp.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    // JPQL: Find user by username
    public Optional<User> getUserByUsername(String username) {
        return userRepo.findByUsername(username);
    }

    // JPQL: Find user by email
    public Optional<User> getUserByEmail(String email) {
        return userRepo.findByEmail(email);
    }

    // Get all users
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    // Get user by ID
    public Optional<User> getUserById(Long id) {
        return userRepo.findById(id);
    }

    // Save new user
    public User createUser(User user) {
        System.out.println("🔄 UserService: Creating user - " + user.getUsername());
        System.out.println("📧 Email: " + user.getEmail());
        try {
            User savedUser = userRepo.save(user);
            System.out.println("💾 UserService: User saved to database with ID: " + savedUser.getId());
            return savedUser;
        } catch (Exception e) {
            System.err.println("💥 UserService: Database error - " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Update user
    public User updateUser(Long id, User user) {
        return userRepo.findById(id).map(existingUser -> {
            existingUser.setUsername(user.getUsername());
            existingUser.setEmail(user.getEmail());
            existingUser.setPassword(user.getPassword());
            return userRepo.save(existingUser);
        }).orElseThrow(() -> new RuntimeException("User not found with id " + id));
    }

    // Delete user
    public void deleteUser(Long id) {
        userRepo.deleteById(id);
    }
    public Page<User> getPaginatedUsers(Pageable pageable) {
    return userRepo.findAll(pageable);
}

    // Get bookings of a specific user
    public List<Booking> getUserBookings(Long userId) {
        return userRepo.findUserBookings(userId);
    }
}
