package com.arhafer.zeldle.exception;

public class GameInitializationException extends RuntimeException {

    public GameInitializationException() {
        super("""
                Attempted to create an already existing game, then failed to retrieve that game.
                Game failed to load is not playable.
                Please refresh the page.""");
    }
}
