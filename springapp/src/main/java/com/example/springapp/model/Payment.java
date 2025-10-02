package com.example.springapp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String transactionId;
    private String paymentMode; // UPI, Card, NetBanking
    private String status;      // SUCCESS, FAILED, PENDING
    private Double amount;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", unique = true) 
    @JsonIgnore
    private Booking booking;   // One payment is linked to one booking
}
