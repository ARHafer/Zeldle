package com.arhafer.zeldle.exception;

public class EmptyItemsTableException extends RuntimeException {

    public EmptyItemsTableException() {
        super("""
                The "items" table in the database is empty.
                No items could be returned, and game is not playable.
                Please submit a bug report and try again later.""");
    }
}
