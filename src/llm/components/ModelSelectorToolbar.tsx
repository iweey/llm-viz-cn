import React from 'react';
import { useProgramState } from '../Sidebar';
import clsx from 'clsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExpand, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { Vec3 } from '@/src/utils/vector';
import { Mat4f } from '@/src/utils/matrix';

const MODEL_DISPLAY_CN: Record<string, { label: string; tip: string }> = {
    'nano-gpt': { label: 'nano-gpt（教学模型 · 8.5万参）', tip: '正在实时运行的 3 层迷你 GPT 模型，用于教学演示' },
    'GPT-2 (small)': { label: 'GPT-2 Small（1.24亿参）', tip: '12 层 / 768 维 / 12 头，直观对比模型体量' },
    'GPT-2 (XL)': { label: 'GPT-2 XL（15亿参）', tip: '48 层 / 1600 维 / 25 头，感受参数规模跃迁' },
    'GPT-3': { label: 'GPT-3（1750亿参）', tip: '96 层 / 12288 维 / 96 头（点击加载巨型骨架）' },
};

export const ModelSelectorToolbar: React.FC<{
}> = () => {
    let progState = useProgramState();

    function makeButton(egIndex: number) {

        let example = progState.examples[egIndex] ?? progState.mainExample;

        let isEnabled = example.enabled;
        let isActive = progState.currExampleId === egIndex;
        let meta = MODEL_DISPLAY_CN[example.name];

        function handleClick() {
            if (!isEnabled) {
                example.enabled = true;
            }
            progState.currExampleId = egIndex;
            progState.camera.desiredCamera = example.camera;
            progState.markDirty();
        }

        return <div
            title={meta?.tip ?? example.name}
            className={clsx('m-1.5 px-2.5 py-1 text-xs font-medium rounded shadow cursor-pointer transition-colors hover:bg-blue-300', isActive ? 'bg-blue-200 text-blue-950 ring-1 ring-blue-500' : 'bg-white/95 text-slate-800')}
            onClick={handleClick}
        >
            {meta?.label ?? example.name}
        </div>;
    }

    function onExpandClick() {
        let example = progState.examples[progState.currExampleId] ?? progState.mainExample;
        progState.camera.desiredCamera = example.camera;
        progState.markDirty();
    }

    function onMagnifyClick() {
        let example = progState.examples[progState.currExampleId] ?? progState.mainExample;
        let layout = example.layout ?? progState.layout;

        let obj = layout.residual0;
        let modelTarget = new Vec3(obj.x, obj.y, obj.z);
        let modelMtx = progState.camera.modelMtx.mul(Mat4f.fromTranslation(example.offset))

        let center = modelMtx.mulVec3Proj(modelTarget);
        let zoom = progState.currExampleId === -1 ? 0.7 : 4;
        progState.camera.desiredCamera = {
            center, angle: new Vec3(270, 4.5, zoom),
        };
        progState.markDirty();

    }

    return <div className='absolute top-0 left-0 flex flex-col z-[4]'>
        <div className='mt-2 ml-2 flex flex-row flex-wrap'>
            {makeButton(0)}
            {makeButton(-1)}
            {makeButton(1)}
            {makeButton(2)}
        </div>
        <div className='ml-2 flex flex-row'>
            <div title='重置全景视角' className={clsx('m-1.5 px-2.5 py-1.5 bg-white/95 text-xs flex items-center gap-1.5 rounded shadow cursor-pointer hover:bg-blue-300')} onClick={onExpandClick}>
                <FontAwesomeIcon icon={faExpand} />
                <span>全景</span>
            </div>
            <div title='聚焦输入嵌入层（近景）' className={clsx('m-1.5 px-2.5 py-1.5 bg-white/95 text-xs flex items-center gap-1.5 rounded shadow cursor-pointer hover:bg-blue-300')} onClick={onMagnifyClick}>
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                <span>近景</span>
            </div>
        </div>
    </div>;

};
