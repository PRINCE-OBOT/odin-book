"use client";

import { motion } from "motion/react";

export function Motion() {
  return (
    <>
    {/* Animating ball */}
      {/* <motion.ul
      className="w-[200px] h-[200px] bg-amber-400"
      initial={{ scale: 0 }}
      animate={{ rotate: 360 }}
      transition={{ duration: 1 }}
      /> */}

{/* Bounce */}
      <motion.button
        className="w-[200px] h-[200px] rounded-full bg-amber-400"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{
          // Animate from initial to the final value within 0.4 seconds
          duration: 0.4,
          // configuring scale as it move from the initial to the final state

          scale: {
            type: "spring",
            // Bounce shoot,
            // 0 means bounce once, just like bouncing a ball once, in this case it just scale from 0 -1
            // 1 means bounce it more often (scale to and fro) while it progresses to 1
            bounce: 0.7,

            // Defines how it settles visually
            // if this is 0, the bounce settles real fast, meaning it shoots real fast
            // as the value increases the shoot becomes more slow
            // Measured in seconds, so here we have 2 seconds
            visualDuration: 0.4
          }
        }}
      />
    </>
  );
}
