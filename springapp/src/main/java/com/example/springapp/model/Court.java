package com.example.springapp.model;


import jakarta.persistence.*;
import lombok.*;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Court {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String courtName;
    private String location;
    private String type;  // Tennis, Badminton, Football, etc.
    private boolean available;
    private Double price;  // Price per hour
    private String image;  // Court image URL

@OneToMany(mappedBy = "court", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
@JsonIgnore
private List<Booking> bookings;   // One court can have many bookings     // One court can have many reviews

}
