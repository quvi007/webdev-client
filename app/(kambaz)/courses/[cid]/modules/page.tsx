"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import Lesson from "./Lesson";
import ModuleControlButtons from "./ModuleControlButtons";
import ModulesControls from "./ModulesControls";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import * as client from "../../client";
import { useIsFaculty } from "../../../account/AccountContext";

export default function Modules() {
    const { cid } = useParams();
    const courseId = cid as string;
    const isFaculty = useIsFaculty();
    const [moduleName, setModuleName] = useState("");
    const modules = useModulesStore((state) => state.modules);
    const setModules = useModulesStore((state) => state.setModules);
    const addModule = useModulesStore((state) => state.addModule);
    const deleteModule = useModulesStore((state) => state.deleteModule);
    const updateModule = useModulesStore((state) => state.updateModule);
    useEffect(() => {
        const load = async () => {
            setModules(await client.findModulesForCourse(courseId));
        };
        load();
    }, [courseId, setModules]);
    const onAddModule = async () => {
        const created = await client.createModuleForCourse(courseId, {
            name: moduleName,
        });
        addModule(created);
    };
    const onRemoveModule = async (moduleId: string) => {
        await client.deleteModule(moduleId);
        deleteModule(moduleId);
    };
    const onUpdateModule = async (module: CourseModule) => {
        await client.updateModule(module);
        updateModule(module);
    };
    return (
        <div>
            <ModulesControls
                moduleName={moduleName}
                setModuleName={setModuleName}
                addModule={onAddModule}
                canEdit={isFaculty}
            />
            <ul id="wd-modules" className="m-0 list-none p-0">
                {modules.map((module) => (
                    <Module
                        key={module._id}
                        controls={
                            isFaculty ? (
                                <ModuleControlButtons
                                    moduleId={module._id}
                                    deleteModule={onRemoveModule}
                                />
                            ) : undefined
                        }
                        title={
                        isFaculty && module.editing ? (
                            <input
                                className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
                                defaultValue={module.name}
                                onChange={(e) => updateModule({ ...module, name: e.target.value })}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        onUpdateModule({ ...module, editing: false });
                                    }
                                }}
                            />
                        ) : (
                            module.name
                        )
                    }>
                        {module.lessons?.map((lesson) => (
                            <Lesson key={lesson._id} title={lesson.name} />
                        ))}
                    </Module>
                ))}
            </ul>
        </div>
    );
}