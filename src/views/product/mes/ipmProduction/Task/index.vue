<template>
  <div class="task_content">
    <taskList
      v-if="active == 0"
      @goTaskDetails="goTaskDetails"
      @changeMachineState="changeMachineState"
      @showHistory="showHistory"
      :groupType.sync="groupType"
      :machineData.sync="machineData"
      :groupTypeList="groupTypeList"
      :machineList="machineList"
      :errorStates="errorStates"
    />
    <taskDetails
      v-else
      @goList="goList"
      @changeMachineState="changeMachineState"
      :groupType.sync="groupType"
      :machineData.sync="machineData"
      :groupTypeList="groupTypeList"
      :machineList="machineList"
      :errorStates="errorStates"
      :planId="planId"
    />
  </div>
</template>

<script>
import taskList from "./module/taskList";
import taskDetails from "./module/taskDetails";
import * as HomeApi from "@/api/ipmProduction/home.js";
import supper from "../components/supperDialog";
import supple from "../components/suppleDialog";
import History from "../components/History";
import { buttonDataPermission } from "@/utils/permission";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import bus from "@/utils/bus";
export default {
  components: {
    taskList,
    taskDetails,
    History
  },
  data() {
    return {
      active: 0,
      planId: "",
      //选中工艺类型
      groupType: "",
      //选择设备
      machineData: {},
      //工艺类型
      groupTypeList: [
        {
          label: "印前",
          value: "PREPRESS",
          permissions: "planpre:begin",
        },
        {
          label: "切纸",
          value: "CUTTING",
          permissions: "plancut:begin",
        },
        {
          label: "印刷",
          value: "PRINT",
          permissions: "planprint:begin",
        },
        {
          label: "印后",
          value: "POSTPRINT",
          permissions: "planafter:begin",
        },
        {
          label: "成型",
          value: "FORMING",
          permissions: "molding:begin",
        },
      ],
      //对应工序下设备
      machineList: [],
      // 设备状态枚举
      errorStates: [
        [
          {
            key: "MATERIALLACK",
            title: "缺料",
            state: false,
          },
          {
            key: "MALFUNCTION",
            title: "故障",
            state: false,
          },
          {
            key: "CALL",
            title: "呼叫",
            state: false,
          },
        ],
      ],
    };
  },
  watch: {
    groupType() {
      this.getMachineList();
    },
    "machineData.id": {
      handler(val) {
        if (val) {
          this.getMachineState();
          bus.$emit("MachineBox", this.machineData);
        }
      },
      immediate: true,
      deep: true,
    },
  },
  created() {
    this.initGroup();
    bus.$on("showSupper", this.showSupper);
    bus.$on("showSupple", this.showSupple);
  },
  beforeDestroy() {
    bus.$off("showSupper");
    bus.$off("showSupple");
  },
  methods: {
    // 根据权限过滤工艺类型,获取默认选中设备
    initGroup() {
      this.groupTypeList = buttonDataPermission(
        this.groupTypeList,
        "permissions"
      );
      if (this.groupTypeList.length) {
        const activeGroup = localStorage.getItem(`checkGroup`);
        const row = this.groupTypeList.find(
          (item) => item.value == activeGroup
        );
        if (activeGroup && row) {
          this.groupType = row.value;
        } else {
          this.groupType = this.groupTypeList[0].value;
        }
      }
    },
    // 根据工艺类型获取设备
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType);
      if (res.success) {
        this.machineList = res.data.content;
        if (this.machineList.length) {
          const defaultMach = localStorage.getItem(`checkMachId`);
          const row = this.machineList.find((item) => item.id == defaultMach);
          if (row) {
            this.machineData = row;
          } else if (res.data.content.length) {
            this.machineData = res.data.content[0];
          }
        }
      }
    },
    // 查询印机状态枚举
    async getMachineState() {
      const res = await HomeApi.getMachineState();
      if (res.success) {
        const arr = [];
        Object.keys(res.data).forEach((key) => {
          const obj = {
            key: key,
            title: res.data[key],
            state: false,
          };
          if (this.machineData.errorStates.some((item) => item === key)) {
            obj.state = true;
          }
          if (obj.key !== "LEAVEPOST") {
            arr.push(obj);
          }
        });
        this.errorStates = arr;
      }
    },
    // 印机状态改变
    async changeMachineState(data) {
      const arr = [];
      data.state ? (data.state = false) : (data.state = true);
      this.errorStates
        .filter((item) => item.state)
        .forEach((item) => arr.push(item.key));
      const res = await HomeApi.changeMachineState(arr, this.machineData.id);
      if (res.success) {
        this.$message.success("操作成功!");
      }
    },
    goTaskDetails(planId) {
      this.planId = planId;
      this.active = 1;
    },
    goList() {
      this.active = 0;
    },
    //创建补纸单
    showSupper(currentTask) {
      this.$layer.iframe({
        content: {
          content: supper,
          parent: this,
          data: {
            currentTask,
            isProduce: true,
          },
        },
        area: defaultWindowSize(),
        title: "补纸申请",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },

    showSupple(currentTask) {
      this.$layer.iframe({
        content: {
          content: supple,
          parent: this,
          data: {
            currentTask,
            isProduce: true,
          },
        },
        area: defaultWindowSize(),
        title: "补版申请",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },

    showHistory(data) {
      const activeWorkGroup = this.groupTypeList.find(item=>item.value == data.workGroup)
      this.$layer.iframe({
        content: {
          content: History,
          parent: this,
          data:{
            ...data,
            workGroupName: activeWorkGroup.name
          }
        },
        area: ["80%","85%"],
        title: "报工记录",
        shade: true,
        shadeClose: false,
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.task_content {
  width: 100%;
  height: 100%;
  padding: 0.15rem 0.22rem;
}
</style>
