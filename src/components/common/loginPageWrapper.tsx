import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from "motion/react";
import { downUpAnimationLogin } from '@app/animation/animation';

export function LoginPageWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
    return (
        <div className="min-h-screen flex items-center justify-center bg-[url('/background.svg')]">
            <div className='w-10/12 md:w-6/12'>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={pathname}
                        variants={downUpAnimationLogin}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="w-full"
                    >
                        {children}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}
