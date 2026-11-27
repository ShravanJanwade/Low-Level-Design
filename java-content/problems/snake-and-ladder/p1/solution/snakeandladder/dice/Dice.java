package snakeandladder.dice;

/** Something that rolls a number of at least 1. Games take one through their constructor, so tests can script the rolls. Leave this file as it is. */
@FunctionalInterface
public interface Dice {
    int roll();
}
