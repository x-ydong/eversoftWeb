<template>
  <div v-if="crud.props.searchToggle && showHeader">
    <el-select
      style="width: 200px"
      class="filter-item"
      v-model="query.customerId"
      filterable
      remote
      clearable
      :remote-method="remoteMethod"
      placeholder="请选择客户"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in clientSelect"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
      <el-pagination
        layout="prev, pager, next"
        :total="total"
        :page-size="clientQuery.size"
        @current-change="handleCurrentChange"
      />
    </el-select>
    <el-select
      v-model="query.states"
      clearable
      filterable
      multiple
      style="width: 200px"
      placeholder="生产状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in states"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      class="filter-item"
      style="width: 200px"
      v-model="delay"
      clearable
      placeholder="预警筛选"
    >
      <el-option
        v-for="item in delayOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      class="filter-item"
      style="width: 100px"
      v-model="query.timeState"
    >
      <el-option label="排程时间" value="planDate" />
      <el-option label="交货时间" value="deliveryTime" />
      <el-option label="完工时间" value="finishTime" />
    </el-select>
    <date-range-picker
      v-if="query.timeState == 'deliveryTime'"
      v-model="query.deliveryTime"
      class="date-item"
      @change="crud.toQuery"
    />
    <date-range-picker
      v-else-if="query.timeState == 'planDate'"
      v-model="query.planDate"
      class="date-item"
      @change="crud.toQuery"
    />
    <date-range-picker
      v-else
      v-model="query.finishTime"
      class="date-item"
      @change="crud.toQuery"
    />
    <el-select
      v-model="query.archiveCodes"
      placeholder="版号"
      filterable
      multiple
      class="filter-item"
      style="width: 200px"
      clearable
      @change="crud.toQuery"
    >
      <div>
        <el-input
          v-model.trim="archiveCodesNewOption"
          type="text"
          size="mini"
          style="margin: 0 20px; width: 82%"
          @keyup.enter.native="
            addOption(
              'plateNumberOptions',
              'archiveCodes',
              'archiveCodesNewOption'
            )
          "
        >
          <i
            slot="suffix"
            class="el-icon-check select_input_icon"
            style="margin-top: 8px"
            @click="
              addOption(
                'plateNumberOptions',
                'archiveCodes',
                'archiveCodesNewOption'
              )
            "
          />
        </el-input>
      </div>
      <el-option
        :label="addOptionTxt"
        value="none"
        disabled
        :style="addOptionRepeat ? 'color: red !important;' : ''"
      />
      <el-option
        v-for="item in plateNumberOptions"
        :key="item"
        :label="item"
        :value="item"
      />
    </el-select>
    <el-select
      v-model="query.dieCodes"
      placeholder="模号"
      multiple
      clearable
      class="filter-item"
      @change="crud.toQuery"
    >
      <div>
        <el-input
          v-model.trim="dieCodesNewOption"
          type="text"
          size="mini"
          style="margin: 0 20px; width: 82%"
          @keyup.enter.native="
            addOption('patternNumberOptions', 'dieCodes', 'dieCodesNewOption')
          "
        >
          <i
            slot="suffix"
            class="el-icon-check select_input_icon"
            style="margin-top: 8px"
            @click="
              addOption('patternNumberOptions', 'dieCodes', 'dieCodesNewOption')
            "
          />
        </el-input>
      </div>
      <el-option
        :label="addOptionTxt"
        value="none"
        disabled
        :style="addOptionRepeat ? 'color: red !important;' : ''"
      />
      <el-option
        v-for="item in patternNumberOptions"
        :key="item"
        :label="item"
        :value="item"
      />
    </el-select>
    <el-select
      v-model="query.machId"
      clearable
      filterable
      style="width: 200px"
      placeholder="生产设备"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in machine"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入搜索内容"
      style="width: 200px"
      class="filter-item"
      @change="crud.toQuery"
      @keyup.enter.native="crud.toQuery"
    />
    <el-button
      type="primary"
      icon="el-icon-printer"
      size="mini"
      @click="printReport()"
    >打印</el-button>
    <el-button
      icon="el-icon-upload2"
      type="primary"
      size="mini"
      @click="exportExcel()"
    >导出</el-button>
    <rrOperation />
  </div>
</template>

<script>
import { header } from "@crud/crud";
import { getClient, getMachine } from "@/api/production/schedule";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
export default {
  components: {
    rrOperation,
    DateRangePicker
  },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    },
    workGroup: {
      type: String,
      default: null,
    },
    machine: {
      type: Array,
    }
  },
  data() {
    return {
      showHeader: false,
      createTime: null,
      clientSelect: [],
      delay: "",
      states:[
        {
          label:'未开始',
          value: 'NO'
        },
        {
          label:'部分完成',
          value: 'HALF'
        },
        {
          label:'全部完成',
          value: 'FINISH'
        }
      ],
      delayOptions: [
        {
          label: "延误",
          value: "1",
        },
        {
          label: "悖论",
          value: "0",
        },
      ],
      clientQuery: {
        current: 1,
        size: 20,
        enabled: true,
        blurry: "",
      },
      total: null,
      totalPages: null,
      addOptionTxt: "输入添加选项",
      addOptionRepeat: false,
      // 版号下拉框
      plateNumberOptions: [],
      //版号下拉框新增值
      archiveCodesNewOption: "",
      // 模号下拉框
      patternNumberOptions: [],
      //模号下拉框新增值
      dieCodesNewOption: "",
    };
  },
  watch: {
    delay(val) {
      if (val === "1") {
        this.query.delay = true;
        this.query.paradox = null;
      } else if (val === "0") {
        this.query.delay = null;
        this.query.paradox = true;
      } else {
        this.query.delay = null;
        this.query.paradox = null;
      }
      this.crud.toQuery();
    },
    addOptionRepeat: {
      handler(val) {
        val
          ? (this.addOptionTxt = "重复添加！")
          : (this.addOptionTxt = "输入添加");
      },
    },
  },
  created() {
    setTimeout(() => {
      this.showHeader = true;
    }, 500);
    this.getClientSelect();
  },
  methods: {
    printReport() {
      this.$parent.printReport();
    },
    exportExcel() {
      this.$parent.exportExcel();
    },
    async getClientSelect() {
      const res = await getClient(this.clientQuery);
      if (res.success) {
        this.clientSelect = res.data.content;
        this.total = res.data.totalElements;
        this.totalPages = res.data.totalPages;
      }
    },
    remoteMethod(val) {
      this.clientQuery.blurry = val;
      this.getClientSelect();
    },
    handleCurrentChange(val) {
      this.clientQuery.current = val;
      this.getClientSelect();
    },
    // 自定义添加下拉框数据
    addOption(type, activeArr, value) {
      if (!this.crud.query[activeArr]) {
        this.crud.query[activeArr] = [];
      }
      if (this[value] === "") {
        return;
      } else {
        const flag = this[type].find((item) => {
          return item === this[value];
        });
        if (flag) {
          this.addOptionRepeat = true;
          setTimeout(() => {
            this.addOptionRepeat = false;
          }, 800);
        } else {
          this[type].push(this[value]);
          this.crud.query[activeArr].push(this[value]);
        }
      }
      this[value] = "";
    },
  },
};
</script>
<style lang="scss" scoped>

</style>
