<template>
  <div class="HomeCont">
    <div class="HomeCont_Top">
      <div class="item1">
        <ItemOne />
      </div>
      <div class="item2">
        <ItemTwo
          :GroupTypeList="groupTypeList"
          :GroupType.sync="groupType"
          :Lock.sync="lock"
          :MachineList="machineList"
          :MachineData.sync="machineData"
        />
      </div>
      <div class="item3 ItemTop">
        <div class="item4">
          <ItemThree :GroupType="groupType" :MachineData="machineData" />
        </div>
        <div class="item5">
          <ItemFour :MachineData="machineData" />
        </div>
      </div>
    </div>
    <div class="HomeCont_Bom">
      <div class="item1">
        <ItemFive :MachineData="machineData" />
      </div>
      <div class="item2">
        <ItemSix />
      </div>
      <div class="item3">
        <ItemSeven />
      </div>
    </div>
  </div>
</template>

<script>
import ItemOne from "./module/HomeItemOne.vue";
import ItemTwo from "./module/HomeItemTwo.vue";
import ItemThree from "./module/HomeItemThree.vue";
import ItemFour from "./module/HomeItemFour.vue";
import ItemFive from "./module/HomeItemFive.vue";
import ItemSix from "./module/HomeItemSix.vue";
import ItemSeven from "./module/HomeItemSeven.vue";
import * as HomeApi from "@/api/ipmProduction/home.js";
import { buttonDataPermission } from "@/utils/permission";
import bus from "@/utils/bus";
export default {
  components: {
    ItemOne,
    ItemTwo,
    ItemThree,
    ItemFour,
    ItemFive,
    ItemSix,
    ItemSeven,
  },
  data() {
    return {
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
      // 工艺类型
      groupType: "",
      // 是否锁定
      lock: false,
      // 工艺类型下是所有设备
      machineList: [],
      // 选中设备
      machineData: {},
    };
  },
  watch: {
    groupType(value) {
      this.getMachineList();
    },
    "machineData.id": {
      handler(val) {
        if (val) {
          bus.$emit("MachineBox", this.machineData);
        }
      },
      immediate: true,
      deep: true,
    },
  },
  created() {
    this.initGroup();
  },
  methods: {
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
          this.lock = true;
          this.getMachineList();
        } else {
          this.groupType = this.groupTypeList[0].value;
          this.lock = false;
          this.getMachineList();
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
          } else {
            this.machineData = res.data.content[0];
          }
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.Home_One {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.2rem;
}
.HomeCont {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.15rem 0.22rem;

  .HomeCont_Top {
    display: flex;
    margin-bottom: 0.15rem;
    height: 54%;
    justify-content: space-between;
  }

  .HomeCont_Bom {
    display: flex;
    height: 44%;
    justify-content: space-between;
  }

  .item1 {
    width: 5.27rem;
    background-color: #fff;
  }

  .item2 {
    width: 7.25rem;
    background-color: #fff;
  }

  .item3 {
    width: 5.84rem;
    background-color: #fff;
  }

  .ItemTop {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background-color: #e8e8e8;

    .item4 {
      width: 100%;
      height: 56%;
      background-color: #fff;
    }

    .item5 {
      width: 100%;
      height: 41%;
      background-color: #fff;
    }
  }
}
</style>
