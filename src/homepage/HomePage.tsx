'use client';
import { faGithub, faTwitter } from '@fortawesome/free-brands-svg-icons';
import { faCircleDollarToSlot, faEnvelope, faUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import s from './HomePage.module.scss';
import { Tooltip } from '../utils/Tooltip';

export const HomePage: React.FC = () => {
    let [emailText, setEmailText] = useState('');
    let router = useRouter();

    function showEmail(ev: React.MouseEvent) {
        let last = 'bycroft';
        let first = 'brendan';
        let domain = 'moc.liamg';
        domain = [...domain].reverse().join('');
        let at = '_' + 'at' + '_';
        setEmailText(text => text ? '' : `${first}.${last} ${at} ${domain}`);
        ev.stopPropagation();
        ev.preventDefault();
    }

    function externalIcon() {
        return <FontAwesomeIcon icon={faUpRightFromSquare} fontSize={10} className='ml-3 mr-1 relative top-[-1px]' />;
    }

    return <div className={s.homePage}>
        <div className={s.headerSection}>
            <div className={s.profilePic}>
                <img src="/me.jpeg" alt="Profile Picture" />
            </div>
            <div className={s.nameSection}>
                <div className={s.name}>
                    Brendan Bycroft
                </div>
                <div className={s.subhead}>
                    原作者 · 软件工程师（本仓库为中文深度增强版）
                </div>
                <div className={s.links}>
                    <Tooltip tip={<>原作者 GitHub /bbycroft {externalIcon()}</>}>
                        <a href="https://github.com/bbycroft" rel="noopener noreferrer" target="_blank">
                            <FontAwesomeIcon icon={faGithub} />
                        </a>
                    </Tooltip>
                    <Tooltip tip={<>Twitter @brendanbycroft {externalIcon()}</>}>
                        <a href="https://twitter.com/brendanbycroft" rel="noopener noreferrer" target="_blank">
                            <FontAwesomeIcon icon={faTwitter} />
                        </a>
                    </Tooltip>
                    <Tooltip tip={`点击${emailText ? '隐藏' : '显示'}原作者邮箱`}>
                        <a onClick={showEmail}>
                            <FontAwesomeIcon icon={faEnvelope} />
                        </a>
                    </Tooltip>
                    <Tooltip tip={<>通过 Stripe 赞助原作者 {externalIcon()}</>}>
                        <a href="https://donate.stripe.com/dR68yQbhxauue8E6oo" rel="noopener noreferrer" target="_blank">
                            <FontAwesomeIcon icon={faCircleDollarToSlot} />
                        </a>
                    </Tooltip>
                </div>
                <div className={s.emailText}>{emailText}</div>
            </div>
        </div>

        <div className={s.projectsSection}>
            <div className={s.sectionTitle}>交互式可视化项目</div>
            <div className={s.projectCard} onClick={() => router.push('/llm')}>
                <div className={s.cardImageWrapper}>
                    <div className={s.cardImage}>
                        <img src="/images/llm-viz-screenshot2.png" alt="LLM 大语言模型 3D 可视化截图" />
                    </div>
                </div>
                <div className={s.cardContent}>
                    <div className={s.cardTitle}>
                        <Link href={"/llm"}>
                            LLM 大语言模型 3D 可视化（中文增强版）
                        </Link>
                    </div>
                    <div className={s.cardText}>
                        对驱动 ChatGPT 与现代大模型的 Transformer（GPT）核心算法进行 3D 实时可视化与分步中文精讲。
                        深入每一次加法、乘法与矩阵运算，并附带彩色 ✦ AI 形象比喻讲解卡片与 3D 悬停中文解析。
                    </div>
                </div>
            </div>
        </div>

        <div className={s.divider} />

        <div className={s.projectsSection}>
            <div className={s.sectionTitle}>原作者简介</div>
            <div className={s.bioText}>
                <p>
                    生于并成长于新西兰，自从第一次接触计算机起我就一直在写代码。
                    获得数学与物理学学士学位后<span className={s.footnoteRef}>1</span>，我自 2013 年起一直从事专业软件工程工作。
                </p>
                <p>
                    在职业生涯中，我涉猎过多种技术领域，从 CUDA 编程到 Web 开发，并深入实践了嵌入式 C、分布式系统架构、数据库、云基础设施、各类算法与 3D 图形学等方向。
                </p>
                <p>
                    我始终追求为自己打造的产品注入极致性能——那是很多人说不清道不明、但每个人都能真切感受到的流畅体验。现代计算机的速度快得惊人，往往还有巨大潜力未被充分挖掘。
                </p>
                <p>
                    我偏爱亲手从零构建核心底层，从长远来看这总能带来丰厚回报：我能透彻理解系统的每一处运作原理，轻松调试和修复问题，并针对手头的任务做出极致优化。同时我也倾向于数据导向（Data-Oriented）的设计理念——绝大多数抽象其实并非必要，简洁的函数往往就能走得很远。
                </p>
                <div className={s.footnotes}>
                    <div className={s.footnote}>1. 2012 年毕业于坎特伯雷大学（University of Canterbury），获数学与物理学学士学位</div>
                </div>
            </div>
        </div>
    </div>;
}
