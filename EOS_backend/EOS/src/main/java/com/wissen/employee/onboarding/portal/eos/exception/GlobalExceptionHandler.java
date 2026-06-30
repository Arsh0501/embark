package com.wissen.employee.onboarding.portal.eos.exception;

import com.wissen.employee.onboarding.portal.eos.dto.common.ErrorResponseDTO;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.ExceptionHandler;

import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice

public class GlobalExceptionHandler {

    @ExceptionHandler(
            MethodArgumentNotValidException.class
    )

    public ResponseEntity<Map<String, String>>
    handleValidationException(

            MethodArgumentNotValidException ex

    ) {

        Map<String, String> errors =
                new HashMap<>();

        ex.getBindingResult()

                .getFieldErrors()

                .forEach(error ->

                        errors.put(

                                error.getField(),

                                error.getDefaultMessage()
                        )
                );

        return ResponseEntity
                .badRequest()
                .body(errors);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponseDTO>
    handleResourceNotFound(
            ResourceNotFoundException ex,
            HttpServletRequest request
    ) {
        ErrorResponseDTO error =
                ErrorResponseDTO.builder()
                        .timestamp(LocalDateTime.now())
                        .status(HttpStatus.NOT_FOUND.value())
                        .error("Not Found")
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .build();
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ErrorResponseDTO>
    handleDuplicateResource(
            DuplicateResourceException ex,
            HttpServletRequest request
    ) {
        ErrorResponseDTO error =
                ErrorResponseDTO.builder()
                        .timestamp(LocalDateTime.now())
                        .status(HttpStatus.CONFLICT.value())
                        .error("Conflict")
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .build();
        return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponseDTO>
    handleBadRequest(
            BadRequestException ex,
            HttpServletRequest request
    ) {
        ErrorResponseDTO error =
                ErrorResponseDTO.builder()
                        .timestamp(LocalDateTime.now())
                        .status(HttpStatus.BAD_REQUEST.value())
                        .error("Bad Request")
                        .message(ex.getMessage())
                        .path(request.getRequestURI())
                        .build();
        return ResponseEntity.badRequest().body(error);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponseDTO>
    handleResponseStatus(
            ResponseStatusException ex,
            HttpServletRequest request
    ) {
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());

        ErrorResponseDTO error =
                ErrorResponseDTO.builder()
                        .timestamp(LocalDateTime.now())
                        .status(status.value())
                        .error(status.getReasonPhrase())
                        .message(ex.getReason() != null ? ex.getReason() : ex.getMessage())
                        .path(request.getRequestURI())
                        .build();

        return ResponseEntity.status(status).body(error);
    }

    @ExceptionHandler(RuntimeException.class)

    public ResponseEntity<ErrorResponseDTO>
    handleRuntimeException(

            RuntimeException ex,

            HttpServletRequest request

    ) {

        ErrorResponseDTO error =

                ErrorResponseDTO.builder()

                        .timestamp(
                                LocalDateTime.now()
                        )

                        .status(
                                HttpStatus.BAD_REQUEST.value()
                        )

                        .error(
                                "Bad Request"
                        )

                        .message(
                                ex.getMessage()
                        )

                        .path(
                                request.getRequestURI()
                        )

                        .build();

        return ResponseEntity
                .badRequest()
                .body(error);
    }

    @ExceptionHandler(Exception.class)

    public ResponseEntity<ErrorResponseDTO>
    handleException(

            Exception ex,

            HttpServletRequest request

    ) {

        ErrorResponseDTO error =

                ErrorResponseDTO.builder()

                        .timestamp(
                                LocalDateTime.now()
                        )

                        .status(
                                HttpStatus.INTERNAL_SERVER_ERROR.value()
                        )

                        .error(
                                "Internal Server Error"
                        )

                        .message(
                                ex.getMessage()
                        )

                        .path(
                                request.getRequestURI()
                        )

                        .build();

        return ResponseEntity
                .internalServerError()
                .body(error);
    }
}