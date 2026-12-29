import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useI18n } from '../hooks/useI18n.jsx';

function chipStyle(active) {
  return {
    background: active
      ? 'linear-gradient(135deg, rgba(240,208,128,0.22), rgba(240,208,128,0.08))'
      : 'rgba(255,255,255,0.02)',
    border: `1px solid ${active ? 'rgba(240,208,128,0.55)' : 'rgba(255,255,255,0.05)'}`,
    color: active ? '#FFE7A8' : '#565F89',
    fontWeight: active ? 700 : 500,
  };
}

function SortableQueueItem({
  item,
  index,
  current,
  onRemove,
}) {
  const { t } = useI18n();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <span
      ref={setNodeRef}
      role="listitem"
      data-testid={`lookup-queue-item-${index}`}
      data-playing={current ? 'true' : undefined}
      aria-current={current ? 'step' : undefined}
      className="inline-flex items-center gap-0.5 pl-2.5 pr-1 py-1 rounded-full text-[11px] touch-none"
      style={{
        ...chipStyle(current),
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.7 : 1,
        cursor: 'grab',
      }}
      {...attributes}
      {...listeners}
    >
      <span>{item.name}</span>
      <button
        type="button"
        data-testid={`lookup-queue-remove-${index}`}
        aria-label={t('lookup.queueRemove', { name: item.name })}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => onRemove(index)}
        className="w-5 h-5 rounded-full text-[13px] leading-none text-slate-400 touch-none"
      >
        ×
      </button>
    </span>
  );
}

export function LookupQueue({
  queue,
  playing,
  activeIndex,
  onRemove,
  onReorder,
}) {
  const { t } = useI18n();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (queue.length === 0) {
    return (
      <div
        className="flex flex-wrap gap-1.5 min-h-[1.75rem] items-center"
        data-testid="lookup-queue-list"
      >
        <p className="text-[11px] text-slate-500 leading-snug">{t('lookup.queueEmpty')}</p>
      </div>
    );
  }

  const ids = queue.map((item) => item.id);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(active.id);
    const to = ids.indexOf(over.id);
    if (from < 0 || to < 0) return;
    onReorder(from, to);
  };

  return (
    <div>
      {queue.length > 1 && (
        <p className="text-[11px] text-slate-500 mb-1.5">{t('lookup.queueReorder')}</p>
      )}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={ids} strategy={rectSortingStrategy}>
          <div
            className="flex flex-wrap gap-1.5 min-h-[1.75rem] items-center"
            data-testid="lookup-queue-list"
            role="list"
            aria-label={t('lookup.queue')}
          >
            {queue.map((item, index) => (
              <SortableQueueItem
                key={item.id}
                item={item}
                index={index}
                current={playing && activeIndex === index}
                onRemove={onRemove}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
