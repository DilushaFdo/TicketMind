package com.dilusha.TicketMind.controllers;

import com.dilusha.TicketMind.dto.SupportAgentResponse;
import com.dilusha.TicketMind.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class SupportAgentController {

    @Autowired
    private UserService userService;

    @GetMapping("/support-agents")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPPORT_AGENT')")
    @Operation(security = @SecurityRequirement(name = "Bearer Authentication"))
    public List<SupportAgentResponse> getSupportAgents() {
        return userService.getSupportAgents();
    }
}