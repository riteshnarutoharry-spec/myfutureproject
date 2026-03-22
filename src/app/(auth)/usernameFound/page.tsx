"use client"
import { Assets } from '@app/components/assets';
import Image from 'next/image';
import React from 'react';
import { Button } from '@app/components/ui/button';
import { useRouter } from 'next/navigation';
import { LoginPageWrapper } from '@app/components';

export default function UsernameFound() {
    const router = useRouter();
    return (
        <LoginPageWrapper>
            <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
                {/* Left Panel */}
                <div className="hidden lg:block bg-loginPage h-full">
                    <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
                        <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
                            Hello, Mate<br /> SunPharma here
                        </h2>
                        <div className="w-32 h-32 lg:w-40 lg:h-40 relative my-10">
                            <Image
                                src="/ResetPassword.svg"
                                alt="Pharmacy Illustration"
                                layout="fill"
                                objectFit="contain"
                                priority
                            />
                        </div>
                        <p className="text-center text-sm md:text-base lg:text-xl leading-relaxed">
                            Forgot your Username/password?
                            <br />
                            Don’t worry, we have got
                            <br />
                            you covered
                        </p>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="flex flex-col px-4 py-6 md:px-6 lg:p-8">
                    {/* Top Row: Back Icon + Logo */}
                    <div className="flex items-center justify-between w-full mb-6">
                        <div className="flex-1 flex justify-start">
                            <div onClick={() => router.push('./login')} className="cursor-pointer">
                                <Assets.LeftIconWithCircle height={32} width={32} />
                            </div>
                        </div>
                        <div className="flex-1 flex justify-center">
                            <Assets.SunLogo height={120} width={120} />
                        </div>
                        <div className="flex-1" />
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 flex flex-col items-center justify-center space-y-5">
                        <div className="text-center">
                            <h2 className="text-xl md:text-2xl font-semibold">Found</h2>
                            <p className="text-muted-foreground text-sm text-center px-4">
                                Please check your username below
                            </p>
                        </div>

                        <div className="relative w-full max-w-sm">
                            <div className="border border-muted rounded-2xl w-full py-8 pt-12 text-center flex flex-col gap-5">
                                <div>
                                    <div className="text-sm text-muted-foreground">Username</div>
                                    <div className="text-xl text-foreground">9999999999</div>
                                </div>
                                <div>
                                    <Button variant={'submit'}>
                                        Copy
                                        <Assets.Copy height={14} width={14} className="ml-2" />
                                    </Button>
                                </div>
                            </div>

                            <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 bg-white rounded-full">
                                <Assets.User
                                    className="bg-selectedBorder/18 rounded-full text-selectedBorder"
                                    height={40}
                                    width={40}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </LoginPageWrapper>
    );
}