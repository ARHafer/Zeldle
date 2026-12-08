package com.arhafer.zeldle.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class CustomExceptionHandler {

    @ExceptionHandler(NoSuchItemException.class)
    public ProblemDetail handleNoSuchItemException(NoSuchItemException e) {
        ProblemDetail response = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        response.setTitle("ERROR 1: NO SUCH ITEM");

        return response;
    }

    @ExceptionHandler(DuplicateGuessException.class)
    public ProblemDetail handleItemPreviouslyGuessedException(DuplicateGuessException e) {
        ProblemDetail response = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); // A 409 seems the most appropriate.
        response.setTitle("ERROR 2: ITEM PREVIOUSLY GUESSED");

        return response;
    }

    @ExceptionHandler(GameOverException.class)
    public ProblemDetail handleGameOverException(GameOverException e) {
        ProblemDetail response = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
        response.setTitle("ERROR 3: GAME OVER");

        return response;
    }

    @ExceptionHandler(EmptyItemsTableException.class)
    public ProblemDetail handleEmptyItemsTableException(EmptyItemsTableException e) {
        ProblemDetail response = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        response.setTitle("FATAL ERROR 1: EMPTY ITEMS TABLE");

        return response;
    }

    @ExceptionHandler(GameInitializationException.class)
    public ProblemDetail handleGameInitializationException(GameInitializationException e) {
        ProblemDetail response = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage());
        response.setTitle("FATAL ERROR 2: GAME INITIALIZATION FAILURE");

        return response;
    }
}
